import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@google/genai";
import {
  buildBatchPrompt,
  createGeminiTranslator,
  MAX_BATCH_ITEMS,
  TranslationResponseError,
  validateBatchReply,
} from "./gemini";
import { TRANSLATION_LANGUAGES } from "./translator";

const mockState = vi.hoisted(() => ({
  generateContent: vi.fn(),
}));

vi.mock("@google/genai", () => {
  class ApiError extends Error {
    status: number;
    constructor({ message, status }: { message: string; status: number }) {
      super(message);
      this.status = status;
    }
  }
  class GoogleGenAI {
    models = { generateContent: mockState.generateContent };
  }
  return { ApiError, GoogleGenAI };
});

const item = { id: "dish_1", name: "부리또(2pc)", description: "구운 또띠아와 모짜치즈" };

function reply(overrides: Record<string, unknown> = {}) {
  const languages = Object.fromEntries(
    TRANSLATION_LANGUAGES.map((language) => [
      language,
      { name: `name-${language}`, description: `desc-${language}` },
    ]),
  );
  return { items: [{ id: "dish_1", ...languages, ...overrides }] };
}

function itemsFromPrompt(contents: string): { id: string }[] {
  const open = contents.lastIndexOf("<items>");
  const close = contents.lastIndexOf("</items>");
  if (open < 0 || close <= open) throw new Error("prompt has no <items>");
  return JSON.parse(contents.slice(open + "<items>".length, close)) as { id: string }[];
}

function okItems(ids: string[]) {
  return JSON.parse(okReply(ids.map((id) => ({ id }))).text).items as Record<string, unknown>[];
}

function okReply(items: { id: string }[]) {
  return {
    text: JSON.stringify({
      items: items.map(({ id }) => {
        const languages = Object.fromEntries(
          TRANSLATION_LANGUAGES.map((language) => [
            language,
            { name: `name-${language}`, description: `desc-${language}` },
          ]),
        );
        return { id, ...languages };
      }),
    }),
  };
}

describe("validateBatchReply", () => {
  it("maps each item id to all five target languages", () => {
    const result = validateBatchReply(reply(), [item.id]);
    const translations = result.valid.get(item.id);
    expect([...(translations?.keys() ?? [])]).toEqual([...TRANSLATION_LANGUAGES]);
    expect(translations?.get("en")).toEqual({ name: "name-en", description: "desc-en" });
  });

  it("cleans whitespace, truncates, and fixes Uzbek apostrophes", () => {
    const result = validateBatchReply(
      reply({
        uz: { name: "  O'zbek  taom ", description: "  G'o'ja   sho'rva  " },
      }),
      [item.id],
    );
    expect(result.valid.get(item.id)?.get("uz")).toEqual({
      name: "Oʻzbek taom",
      description: "Gʻoʻja shoʻrva",
    });
  });

  it("throws only when the reply has no items array", () => {
    expect(() => validateBatchReply({ items: "nope" }, [item.id])).toThrow(TranslationResponseError);
    expect(() => validateBatchReply(null, [item.id])).toThrow(TranslationResponseError);
  });

  it("marks an item invalid for a missing language, an empty name or a missing id, without throwing", () => {
    const missingLanguage = validateBatchReply(reply({ zh: { name: "only-name" } }), [item.id]);
    expect(missingLanguage.valid.size).toBe(0);
    expect(missingLanguage.invalid.get(item.id)).toMatch(/zh/);

    const emptyName = validateBatchReply(reply({ ru: { name: "  ", description: "" } }), [item.id]);
    expect(emptyName.invalid.get(item.id)).toMatch(/empty ru name/);

    const empty = validateBatchReply({ items: [] }, [item.id]);
    expect(empty.invalid.get(item.id)).toMatch(/missing/);
  });

  it("ignores unknown ids and repeated ids", () => {
    const unknown = validateBatchReply(reply({ id: "unknown" }), [item.id]);
    expect(unknown.valid.size).toBe(0);
    expect(unknown.invalid.has(item.id)).toBe(true);

    const twice = validateBatchReply({ items: [reply().items[0], reply({ en: { name: "other", description: "" } }).items[0]] }, [
      item.id,
    ]);
    expect(twice.valid.get(item.id)?.get("en")?.name).toBe("name-en");
  });

  it("keeps the 19 valid items when 1 of 20 is missing or malformed", () => {
    const ids = Array.from({ length: 20 }, (_, i) => `d${i}`);
    const items = okItems(ids);
    const broken = { ...items[7], ko: { name: 5 } }; // malformed
    const reply20 = { items: [...items.slice(0, 7), broken, ...items.slice(9)] }; // d7 malformed, d8 missing
    const result = validateBatchReply(reply20, ids);
    expect(result.valid.size).toBe(18);
    expect([...result.invalid.keys()].sort()).toEqual(["d7", "d8"]);

    const result19 = validateBatchReply({ items: [...items.slice(0, 7), ...items.slice(8)] }, ids);
    expect(result19.valid.size).toBe(19);
    expect([...result19.invalid.keys()]).toEqual(["d7"]);
  });
});

describe("buildBatchPrompt", () => {
  it("includes all five languages, item ids/name/description and auto-detection", () => {
    const prompt = buildBatchPrompt("dish", [item], { cuisine: "한식" });
    for (const language of TRANSLATION_LANGUAGES) expect(prompt).toContain(`"${language}"`);
    expect(prompt).toContain("Detect each item's source language automatically");
    expect(prompt).toContain(JSON.stringify(item));
    expect(prompt).toContain("한식");
  });

  it("uses the category instruction for category headings", () => {
    const prompt = buildBatchPrompt("category", [{ ...item, description: "" }], { cuisine: "" });
    expect(prompt).toContain("menu section headings");
    expect(prompt).toContain('Return "" for every "description"');
  });
});

describe("createGeminiTranslator batching", () => {
  beforeEach(() => {
    mockState.generateContent.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("sends a single batch as one request with no delay", async () => {
    vi.useFakeTimers();
    mockState.generateContent.mockImplementation(async ({ contents }: { contents: string }) =>
      okReply(itemsFromPrompt(contents)),
    );
    const translator = createGeminiTranslator("test-key", "test-model");
    const items = Array.from({ length: MAX_BATCH_ITEMS }, (_, i) => ({
      id: `d${i}`,
      name: `name ${i}`,
      description: "",
    }));

    const pending = translator.dishes(items, { cuisine: "" });
    await vi.advanceTimersByTimeAsync(0);
    expect(mockState.generateContent).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);

    const result = await pending;
    expect(result.translations.size).toBe(MAX_BATCH_ITEMS);
    expect(result.failures.size).toBe(0);
  });

  it("chunks larger batches and paces only between chunks", async () => {
    vi.useFakeTimers();
    mockState.generateContent.mockImplementation(async ({ contents }: { contents: string }) =>
      okReply(itemsFromPrompt(contents)),
    );
    const translator = createGeminiTranslator("test-key", "test-model");
    const items = Array.from({ length: MAX_BATCH_ITEMS + 1 }, (_, i) => ({
      id: `d${i}`,
      name: `name ${i}`,
      description: "",
    }));

    const pending = translator.dishes(items, { cuisine: "" });
    await vi.advanceTimersByTimeAsync(0);
    expect(mockState.generateContent).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(5_000);
    const result = await pending;
    expect(mockState.generateContent).toHaveBeenCalledTimes(2);
    expect(result.translations.size).toBe(MAX_BATCH_ITEMS + 1);
  });

  it("retries malformed JSON and rate limits with backoff", async () => {
    vi.useFakeTimers();
    const good = okReply([{ id: item.id }]);
    mockState.generateContent
      .mockResolvedValueOnce({ text: "{not valid json" })
      .mockRejectedValueOnce(new ApiError({ status: 429, message: '{"retryDelay":"5s"}' }))
      .mockResolvedValueOnce(good);
    const translator = createGeminiTranslator("test-key", "test-model");

    const pending = translator.dishes([item], { cuisine: "" });
    await vi.advanceTimersByTimeAsync(0);
    expect(mockState.generateContent).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(500);
    expect(mockState.generateContent).toHaveBeenCalledTimes(2);

    await vi.advanceTimersByTimeAsync(5_500);
    const result = await pending;
    expect(mockState.generateContent).toHaveBeenCalledTimes(3);
    expect(result.translations.get(item.id)?.get("en")?.name).toBe("name-en");
  });

  it("saves the valid items of a partial reply and asks again only for the failed one", async () => {
    vi.useFakeTimers();
    const ids = Array.from({ length: 20 }, (_, i) => `d${i}`);
    const all = okItems(ids);
    mockState.generateContent
      // First reply: d7 malformed, d8 missing.
      .mockResolvedValueOnce({ text: JSON.stringify({ items: [...all.slice(0, 7), { id: "d7", en: "oops" }, ...all.slice(9)] }) })
      // Retry for just d7 and d8.
      .mockImplementationOnce(async ({ contents }: { contents: string }) => okReply(itemsFromPrompt(contents)));
    const translator = createGeminiTranslator("test-key", "test-model");

    const pending = translator.dishes(
      ids.map((id) => ({ id, name: id, description: "" })),
      { cuisine: "" },
    );
    await vi.advanceTimersByTimeAsync(5_000);
    const result = await pending;

    expect(mockState.generateContent).toHaveBeenCalledTimes(2);
    expect(itemsFromPrompt(mockState.generateContent.mock.calls[1][0].contents).map((i) => i.id)).toEqual(["d7", "d8"]);
    expect(result.translations.size).toBe(20);
    expect(result.failures.size).toBe(0);
  });

  it("reports an item that stays invalid as failed and keeps everything else", async () => {
    vi.useFakeTimers();
    const ids = ["a", "b", "c"];
    const all = okItems(ids);
    const withoutB = JSON.stringify({ items: [all[0], all[2]] });
    mockState.generateContent.mockResolvedValueOnce({ text: withoutB }).mockResolvedValueOnce({ text: withoutB });
    const translator = createGeminiTranslator("test-key", "test-model");

    const pending = translator.dishes(
      ids.map((id) => ({ id, name: id, description: "" })),
      { cuisine: "" },
    );
    await vi.advanceTimersByTimeAsync(5_000);
    const result = await pending;

    expect([...result.translations.keys()].sort()).toEqual(["a", "c"]);
    expect([...result.failures.keys()]).toEqual(["b"]);
    expect(mockState.generateContent).toHaveBeenCalledTimes(2);
  });

  it("isolates a failing chunk: earlier chunks are kept, only its items fail", async () => {
    vi.useFakeTimers();
    mockState.generateContent
      .mockImplementationOnce(async ({ contents }: { contents: string }) => okReply(itemsFromPrompt(contents)))
      .mockRejectedValueOnce(new ApiError({ status: 500, message: "boom" }));
    const translator = createGeminiTranslator("test-key", "test-model");
    const items = Array.from({ length: MAX_BATCH_ITEMS + 1 }, (_, i) => ({ id: `d${i}`, name: `n${i}`, description: "" }));

    const pending = translator.dishes(items, { cuisine: "" });
    await vi.advanceTimersByTimeAsync(5_000);
    const result = await pending;

    expect(result.translations.size).toBe(MAX_BATCH_ITEMS);
    expect([...result.failures.keys()]).toEqual([`d${MAX_BATCH_ITEMS}`]);
    expect(result.failures.get(`d${MAX_BATCH_ITEMS}`)).toBe("boom");
  });
});

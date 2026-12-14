"use client";

import { ChevronDown, Globe, Leaf, Search, X } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Chip, Dot } from "@/components/ui/chip";
import { Input } from "@/components/ui/field";
import { IconButton } from "@/components/ui/icon-button";
import { AddButton, QuantityStepper } from "@/components/ui/stepper";
import { DishRow } from "@/components/patterns/dish-row";
import { OrderBar } from "@/components/patterns/order-bar";
import { qtyOf, resolveCart } from "@/lib/cart/cart";
import { track, trackScanOnce } from "@/lib/client/track";
import { useCart } from "@/lib/cart/use-cart";
import type { GuestDish, GuestMenu, GuestSection } from "@/lib/data/guest";
import type { LanguageCode } from "@/lib/domain/types";
import { formatWon } from "@/lib/format";
import { t, type Messages } from "@/lib/i18n";
import { cx } from "@/lib/cx";
import { DishSheet } from "./dish-sheet";
import { DishTags, dishSubtitle } from "./dish-tags";
import { EmptyState } from "./empty-state";
import { LanguageSheet } from "./language-sheet";
import { OpenStatus } from "./open-status";
import { paths } from "@/lib/paths";

type Filter = "vegetarian" | "noPork" | "notSpicy";

/**
 * 03 · Menu (mobile.md → 03), with 07 · No results as its search mode and
 * 04 · Dish detail as a sheet opened by ?dish=<id>, and 02 · Language as a
 * sheet opened from the language pill.
 */
export function MenuScreen({
  menu,
  lang,
  messages: m,
}: {
  menu: GuestMenu;
  lang: LanguageCode;
  messages: Messages;
}) {
  const { restaurant, sections, dishesById } = menu;
  const slug = restaurant.slug;
  const { cart, add: addToCart, setQty } = useCart(slug);

  // ── Analytics (MenuEvent): scan once per tab, dish views, adds ──────
  useEffect(() => trackScanOnce(slug, lang), [slug, lang]);
  const add = (dishId: string, qty?: number) => {
    addToCart(dishId, qty);
    track(slug, lang, "add", dishId);
  };

  // ── Search & filters ────────────────────────────────────────────────
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [filters, setFilters] = useState<Set<Filter>>(new Set());
  const searchRef = useRef<HTMLInputElement>(null);

  const toggleFilter = (f: Filter) =>
    setFilters((prev) => {
      const next = new Set(prev);
      if (next.has(f)) next.delete(f);
      else next.add(f);
      return next;
    });

  const visibleSections = useMemo(() => {
    const pass = (d: GuestDish) =>
      (!filters.has("vegetarian") || d.dietTags.includes("vegetarian")) &&
      (!filters.has("noPork") || !d.dietTags.includes("pork")) &&
      (!filters.has("notSpicy") || !d.spiceLevel);
    return sections
      .map((s) => ({ ...s, dishes: s.dishes.filter(pass) }) as GuestSection)
      .filter((s) => s.dishes.length > 0);
  }, [sections, filters]);

  const q = query.trim().toLowerCase();
  const searchResults = useMemo(() => {
    if (!q) return [];
    const seen = new Set<string>();
    const out: GuestDish[] = [];
    for (const s of sections) {
      for (const d of s.dishes) {
        if (seen.has(d.id)) continue;
        seen.add(d.id);
        const haystack = [d.name, d.originalName, d.gloss, ...d.ingredients].join(" ").toLowerCase();
        if (haystack.includes(q)) out.push(d);
      }
    }
    return out;
  }, [q, sections]);

  const exitSearch = () => {
    setQuery("");
    setSearching(false);
    searchRef.current?.blur();
  };

  // ── Category tabs + scroll spy ──────────────────────────────────────
  const [active, setActive] = useState<string | null>(null);
  const activeId = active ?? visibleSections[0]?.id ?? null;
  const sectionRefs = useRef(new Map<string, HTMLElement>());
  const tabRefs = useRef(new Map<string, HTMLElement>());
  const tabsRef = useRef<HTMLDivElement>(null);
  const jumping = useRef(false);

  useEffect(() => {
    if (searching) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (jumping.current) return;
        const top = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-80px 0px -60% 0px" },
    );
    sectionRefs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visibleSections, searching]);

  // Keep the active tab visible in the horizontal tab row.
  useEffect(() => {
    const tab = activeId ? tabRefs.current.get(activeId) : null;
    const row = tabsRef.current;
    if (tab && row) row.scrollTo({ left: tab.offsetLeft - 20, behavior: "smooth" });
  }, [activeId]);

  const jumpTo = (id: string) => {
    setActive(id);
    jumping.current = true;
    sectionRefs.current.get(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => (jumping.current = false), 700);
  };

  // ── Dish sheet via ?dish= ───────────────────────────────────────────
  const params = useSearchParams();
  const openId = params.get("dish");
  const openDish = openId ? dishesById[openId] : undefined;
  const openDishId = openDish?.id;
  useEffect(() => {
    if (openDishId) track(slug, lang, "view", openDishId);
  }, [openDishId, slug, lang]);
  const pushedSheet = useRef(false);

  const openSheet = (id: string) => {
    pushedSheet.current = true;
    window.history.pushState(null, "", `?dish=${encodeURIComponent(id)}`);
  };
  const closeSheet = useCallback(() => {
    if (pushedSheet.current) {
      pushedSheet.current = false;
      window.history.back();
    } else {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  // ── Language sheet ──────────────────────────────────────────────────
  const [languageOpen, setLanguageOpen] = useState(false);
  const closeLanguage = useCallback(() => setLanguageOpen(false), []);

  // ── Cart / order bar ────────────────────────────────────────────────
  const resolved = resolveCart(cart, dishesById);

  const renderRow = (d: GuestDish) => {
    const qty = qtyOf(cart, d.id);
    return (
      <DishRow
        key={d.id}
        name={d.name}
        subtitle={dishSubtitle(d)}
        photoUrl={d.photoUrl}
        tags={<DishTags dish={d} messages={m} />}
        price={formatWon(d.price)}
        faded={!d.isAvailable}
        onOpen={() => openSheet(d.id)}
        action={
          !d.isAvailable ? null : qty > 0 ? (
            <QuantityStepper
              value={qty}
              onDecrement={() => setQty(d.id, qty - 1)}
              onIncrement={() => setQty(d.id, qty + 1)}
              decrementLabel={t(m, "a11y.removeOne")}
              incrementLabel={t(m, "a11y.addOne")}
            />
          ) : (
            <AddButton onClick={() => add(d.id)} label={t(m, "a11y.add", { dish: d.name })} />
          )
        }
      />
    );
  };

  const sectionTitle = (s: GuestSection) => (s.kind === "chefs-picks" ? t(m, "menu.chefsPicks") : s.name);

  return (
    <div lang={lang} className="min-h-dvh pb-28">
      {/* Header (hidden while searching) */}
      {!searching && (
        <header className="flex items-start justify-between gap-3 px-5 pt-[calc(env(safe-area-inset-top)+16px)]">
          <div className="min-w-0">
            <h1 className="truncate text-h1 text-ink">{restaurant.name}</h1>
            <div className="mt-1">
              <OpenStatus hours={restaurant.hours} breakTime={restaurant.breakTime} messages={m} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setLanguageOpen(true)}
            aria-label={t(m, "a11y.changeLanguage")}
            aria-haspopup="dialog"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-pill border border-line bg-surface px-3 text-sm font-bold text-ink transition hover:bg-sand"
          >
            <Globe size={18} strokeWidth={2} aria-hidden />
            {lang.toUpperCase()}
            <ChevronDown size={16} strokeWidth={2} aria-hidden />
          </button>
        </header>
      )}

      {/* Search */}
      <div
        className={cx(
          "px-5",
          searching ? "sticky top-0 z-20 bg-background pt-[calc(env(safe-area-inset-top)+12px)] pb-3" : "mt-4",
        )}
      >
        <Input
          ref={searchRef}
          type="search"
          enterKeyHint="search"
          icon={Search}
          iconClassName={searching ? "text-terracotta" : "text-muted"}
          radius="card-sm"
          placeholder={t(m, "menu.searchPlaceholder")}
          aria-label={t(m, "menu.searchPlaceholder")}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value) setSearching(true);
          }}
          onFocus={() => setSearching(true)}
          onBlur={() => !query && setSearching(false)}
          trailing={
            searching && (
              <IconButton
                icon={X}
                label={t(m, "search.clear")}
                size={28}
                tone="sand"
                // Keep focus logic simple: clear + leave search mode.
                onMouseDown={(e) => e.preventDefault()}
                onClick={exitSearch}
              />
            )
          }
        />
      </div>

      {searching ? (
        <SearchResults
          query={query.trim()}
          results={searchResults}
          sections={sections}
          sectionTitle={sectionTitle}
          renderRow={renderRow}
          messages={m}
          onBrowse={(id) => {
            exitSearch();
            window.setTimeout(() => jumpTo(id), 50);
          }}
          fallback={<SectionList sections={sections} sectionTitle={sectionTitle} renderRow={renderRow} sectionRefs={null} />}
        />
      ) : (
        <>
          {/* Filter chips */}
          <div role="group" aria-label={t(m, "a11y.filters")} className="scrollbar-none mt-3 flex gap-2 overflow-x-auto px-5">
            <Chip selected={filters.size === 0} onClick={() => setFilters(new Set())}>
              {t(m, "menu.filter.all")}
            </Chip>
            <Chip
              selected={filters.has("vegetarian")}
              onClick={() => toggleFilter("vegetarian")}
              leading={<Leaf size={16} strokeWidth={2} className={filters.has("vegetarian") ? "" : "text-success"} aria-hidden />}
            >
              {t(m, "menu.filter.vegetarian")}
            </Chip>
            <Chip
              selected={filters.has("noPork")}
              onClick={() => toggleFilter("noPork")}
              leading={<Dot className={filters.has("noPork") ? "bg-white" : "bg-warning"} />}
            >
              {t(m, "menu.filter.noPork")}
            </Chip>
            <Chip
              selected={filters.has("notSpicy")}
              onClick={() => toggleFilter("notSpicy")}
              leading={<Dot className={filters.has("notSpicy") ? "bg-white" : "bg-danger"} />}
            >
              {t(m, "menu.filter.notSpicy")}
            </Chip>
          </div>

          {/* Category tabs (sticky) */}
          {visibleSections.length > 0 && (
            <nav aria-label={t(m, "a11y.categories")} className="sticky top-0 z-20 mt-4 bg-background">
              <div ref={tabsRef} className="scrollbar-none flex gap-6 overflow-x-auto border-b border-line px-5">
                {visibleSections.map((s) => {
                  const isActive = s.id === activeId;
                  return (
                    <button
                      key={s.id}
                      ref={(el) => {
                        if (el) tabRefs.current.set(s.id, el);
                        else tabRefs.current.delete(s.id);
                      }}
                      type="button"
                      aria-current={isActive || undefined}
                      onClick={() => jumpTo(s.id)}
                      className={cx(
                        "relative shrink-0 pt-3 pb-3 text-base whitespace-nowrap transition-colors",
                        isActive ? "font-bold text-ink" : "font-semibold text-muted hover:text-ink",
                      )}
                    >
                      {sectionTitle(s)}
                      {isActive && <span aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-terracotta" />}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}

          {visibleSections.length > 0 ? (
            <SectionList
              sections={visibleSections}
              sectionTitle={sectionTitle}
              renderRow={renderRow}
              sectionRefs={sectionRefs}
              subtitle={(s) => (s.kind === "chefs-picks" ? t(m, "menu.chefsPicksSub") : null)}
            />
          ) : (
            <EmptyState icon={Search} title={t(m, "search.noResultsTitle")} body={t(m, "filters.noResultsBody")} />
          )}
        </>
      )}

      {resolved.itemCount > 0 && !openDish && (
        <OrderBar
          href={paths.guest.order(slug, lang)}
          count={resolved.itemCount}
          title={t(m, "menu.viewOrder")}
          items={resolved.lines.map((l) => l.dish.name).join(", ")}
          total={formatWon(resolved.total)}
        />
      )}

      {languageOpen && (
        <LanguageSheet slug={slug} current={lang} messages={m} onClose={closeLanguage} />
      )}

      {openDish && (
        <DishSheet
          key={openDish.id}
          dish={openDish}
          messages={m}
          onClose={closeSheet}
          onAdd={(qty) => {
            add(openDish.id, qty);
            closeSheet();
          }}
        />
      )}
    </div>
  );
}

function SectionList({
  sections,
  sectionTitle,
  renderRow,
  sectionRefs,
  subtitle,
}: {
  sections: GuestSection[];
  sectionTitle: (s: GuestSection) => string;
  renderRow: (d: GuestDish) => React.ReactNode;
  sectionRefs: React.RefObject<Map<string, HTMLElement>> | null;
  subtitle?: (s: GuestSection) => string | null;
}) {
  return (
    <div className="mt-5 space-y-7 px-5">
      {sections.map((s) => {
        const sub = subtitle?.(s);
        return (
          <section
            key={s.id}
            id={s.id}
            ref={(el) => {
              if (!sectionRefs) return;
              if (el) sectionRefs.current.set(s.id, el);
              else sectionRefs.current.delete(s.id);
            }}
            className="scroll-mt-16"
          >
            <h2 className="mb-3 flex items-baseline gap-2.5">
              <span className="text-h2 text-ink">{sectionTitle(s)}</span>
              {sub && <span className="text-[13px] font-medium text-muted">{sub}</span>}
            </h2>
            <div className="space-y-3">{s.dishes.map(renderRow)}</div>
          </section>
        );
      })}
    </div>
  );
}

/** 07 · No results, and the result list while searching. */
function SearchResults({
  query,
  results,
  sections,
  sectionTitle,
  renderRow,
  messages: m,
  onBrowse,
  fallback,
}: {
  query: string;
  results: GuestDish[];
  sections: GuestSection[];
  sectionTitle: (s: GuestSection) => string;
  renderRow: (d: GuestDish) => React.ReactNode;
  messages: Messages;
  onBrowse: (sectionId: string) => void;
  fallback: React.ReactNode;
}) {
  if (!query) return fallback;
  if (results.length > 0) {
    return <div className="mt-2 space-y-3 px-5">{results.map(renderRow)}</div>;
  }
  return (
    <EmptyState
      icon={Search}
      title={t(m, "search.noResultsTitle")}
      body={t(m, "search.noResultsBody", { query })}
      className="pt-[88px]"
    >
      <p className="mt-7 text-label text-muted">{t(m, "search.browse")}</p>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {sections.map((s) => (
          <Chip key={s.id} className="px-4" onClick={() => onBrowse(s.id)}>
            {sectionTitle(s)}
          </Chip>
        ))}
      </div>
    </EmptyState>
  );
}

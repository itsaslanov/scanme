import { getOwnerMenu, getOwnerSession } from "@/lib/data/owner";
import { setDishAvailability } from "@/lib/data/owner-actions";
import { formatWon } from "@/lib/format";
import { appUrl } from "@/lib/hosts";
import { Placeholder } from "@/components/dev/placeholder";

/** B · Menu editor. */
export default async function OwnerMenuPage() {
  const { restaurant } = await getOwnerSession();
  const { categories, dishes, stats } = await getOwnerMenu(restaurant.id);

  return (
    <Placeholder screen="B · 메뉴" spec="owner-panel.md → B">
      <p>
        메뉴 {stats.dishCount}개 · 카테고리 {stats.categoryCount}개 · 대표 메뉴 {stats.signatureCount}개
      </p>
      <a href={appUrl("menu", `/${restaurant.slug}`)} target="_blank" className="underline">
        손님 화면 미리보기 ↗
      </a>
      <ul className="flex flex-wrap gap-2 text-sm">
        {categories.map((c) => (
          <li key={c.id} className="rounded border px-2">
            {c.name} {c.dishCount}
          </li>
        ))}
      </ul>
      <ul className="divide-y rounded-lg border">
        {dishes.map((d) => (
          <li key={d.id} className={`flex items-center justify-between p-2 ${d.isAvailable ? "" : "opacity-50"}`}>
            <span>
              <b>{d.name}</b> {d.isSignature && "★"}{" "}
              <span className="text-xs">{d.dietTags.join(", ")}</span>
            </span>
            <span className="flex items-center gap-3">
              <b>{formatWon(d.price)}</b>
              <form action={setDishAvailability.bind(null, d.id, !d.isAvailable)}>
                <button className="rounded border px-2 text-xs">
                  {d.isAvailable ? "판매 중" : "품절"}
                </button>
              </form>
            </span>
          </li>
        ))}
      </ul>
    </Placeholder>
  );
}

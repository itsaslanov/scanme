import { ChefsPickBadge, DietTag, PopularBadge } from "@/components/ui/badge";
import type { GuestDish } from "@/lib/data/guest";
import { t, type Messages } from "@/lib/i18n";

/**
 * Tags row for a guest dish card: Chef's pick, Popular, diet tags, Spicy, Sold out.
 * The data layer already emptied what the owner hides, so this only renders.
 */
export function DishTags({ dish, messages: m }: { dish: GuestDish; messages: Messages }) {
  return (
    <>
      {dish.isSignature && <ChefsPickBadge>{t(m, "menu.chefsPick")}</ChefsPickBadge>}
      {dish.isPopular && <PopularBadge size="md">{t(m, "menu.popular")}</PopularBadge>}
      {dish.dietTags.map((tag) => (
        <DietTag key={tag} kind={tag}>
          {t(m, `tag.${tag}`)}
        </DietTag>
      ))}
      {!!dish.spiceLevel && <DietTag kind="spicy">{t(m, "tag.spicy")}</DietTag>}
      {!dish.isAvailable && <DietTag kind="sold-out">{t(m, "menu.soldOut")}</DietTag>}
    </>
  );
}

/** "삼겹살 · Grilled pork belly": original name + gloss, skipping what is empty or repeated. */
export function dishSubtitle(dish: GuestDish): string {
  const parts = [dish.originalName !== dish.name ? dish.originalName : "", dish.gloss];
  return parts.filter(Boolean).join(" · ");
}

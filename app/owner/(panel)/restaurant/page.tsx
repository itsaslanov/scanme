import { getOwnerSession } from "@/lib/data/owner";
import { DataDump, Placeholder } from "@/components/dev/placeholder";

/** D · Restaurant info. */
export default async function OwnerRestaurantPage() {
  const { restaurant } = await getOwnerSession();
  const { name, cuisine, phone, address, areaLabel, menuLanguage, hours } = restaurant;
  return (
    <Placeholder screen="D · 매장 정보" spec="owner-panel.md → D">
      <p>손님이 메뉴 상단에서 보는 정보예요.</p>
      <DataDump data={{ name, cuisine, phone, address, areaLabel, menuLanguage, hours }} />
    </Placeholder>
  );
}

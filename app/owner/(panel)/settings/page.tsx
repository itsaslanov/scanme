import { getOwnerSession } from "@/lib/data/owner";
import { DataDump, Placeholder } from "@/components/dev/placeholder";

/** E · Settings. */
export default async function OwnerSettingsPage() {
  const { user, restaurant } = await getOwnerSession();
  return (
    <Placeholder screen="E · 설정" spec="owner-panel.md → E">
      <p>계정과 손님에게 보이는 메뉴 설정</p>
      <DataDump
        data={{
          account: { name: user.name, email: user.email },
          display: restaurant.display,
          weeklyReport: restaurant.weeklyReport,
        }}
      />
    </Placeholder>
  );
}

import { getOwnerSession } from "@/lib/data/owner";
import { appUrl, displayMenuLink } from "@/lib/hosts";
import { Placeholder } from "@/components/dev/placeholder";

/** C · QR codes. One QR per restaurant, encoding the guest menu URL. */
export default async function OwnerQrPage() {
  const { restaurant } = await getOwnerSession();
  return (
    <Placeholder screen="C · QR 코드" spec="owner-panel.md → C">
      <p>매장 전체에 QR 코드 하나면 충분해요. 메뉴를 수정해도 QR은 바뀌지 않아요.</p>
      <p>
        메뉴 링크: <b>{displayMenuLink(restaurant.slug)}</b>
      </p>
      <p className="font-mono text-xs">QR encodes: {appUrl("menu", `/${restaurant.slug}`)}</p>
    </Placeholder>
  );
}

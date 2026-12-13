import { Placeholder } from "@/components/dev/placeholder";

/** menu.<root>/ with no restaurant slug. Guests only arrive here by mistyping. */
export default function GuestHome() {
  return (
    <Placeholder screen="Oaziz Menu" spec="no spec · bare menu host">
      <p>Scan the QR code on your table to open the menu.</p>
    </Placeholder>
  );
}

import { redirect } from "next/navigation";
import { paths } from "@/lib/paths";

/** /owner → menu editor, the default page after login. */
export default function OwnerHome() {
  redirect(paths.owner.menu);
}

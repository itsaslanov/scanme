import { redirect } from "next/navigation";

/** app.<root>/ → menu editor, the default page after login. */
export default function OwnerHome() {
  redirect("/menu");
}

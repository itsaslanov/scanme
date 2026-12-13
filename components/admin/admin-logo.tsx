import { LogoMark } from "@/components/ui/logo";

/** Admin logo block: square mark + "Oaziz Menu" + "● ADMIN CONSOLE" (super-admin.md → Admin Sidebar / Auth layout). */
export function AdminLogo({ size = "sm" }: { size?: "sm" | "lg" }) {
  const lg = size === "lg";
  return (
    <span className="inline-flex items-center gap-3">
      <LogoMark size={lg ? 44 : 36} shape="square" />
      <span className="flex flex-col">
        <span className={lg ? "text-xl font-extrabold text-white" : "text-[17px] font-extrabold text-white"}>
          Oaziz Menu
        </span>
        <span
          className={`flex items-center gap-1.5 font-bold tracking-[0.1em] text-cream ${lg ? "text-[11px]" : "text-[10px]"}`}
        >
          <span aria-hidden className="size-1.5 rounded-pill bg-terracotta" />
          ADMIN CONSOLE
        </span>
      </span>
    </span>
  );
}

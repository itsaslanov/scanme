import { QrCode } from "lucide-react";
import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { DietTag } from "@/components/ui/badge";
import { DishPhoto } from "@/components/patterns/dish-row";
import { OwnerLanguageSwitch } from "@/components/owner/i18n";
import { OwnerI18n } from "@/components/owner/owner-i18n";
import { getOwnerT } from "@/lib/i18n/owner/server";

/**
 * Auth layout for A / A2 / A3 (owner-panel.md → Auth layout): brand panel +
 * centered form, in the owner's language (한국어 / English switch at the top
 * right). The language is a cookie, so everything sits inside <Suspense>.
 */
export default function OwnerAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-background" />}>
      <OwnerI18n>
        <div className="flex min-h-dvh">
          <BrandPanel />
          <main className="relative flex flex-1 items-center justify-center bg-background px-6 py-12">
            <div className="absolute top-6 right-6">
              <OwnerLanguageSwitch tone="light" />
            </div>
            <div className="w-full max-w-[400px]">{children}</div>
          </main>
        </div>
      </OwnerI18n>
    </Suspense>
  );
}

const LANGS = ["English", "한국어", "O‘zbekcha", "Русский", "中文"];

async function BrandPanel() {
  const t = await getOwnerT();
  return (
    <aside className="relative hidden w-[640px] shrink-0 flex-col overflow-hidden bg-forest px-14 py-[52px] text-white lg:flex">
      <span aria-hidden className="absolute -top-24 right-[-180px] size-[520px] rounded-pill bg-white/5" />
      <span aria-hidden className="absolute -bottom-40 -left-40 size-[420px] rounded-pill bg-decor-brown/60" />

      <div className="relative">
        <Logo size={36} textClassName="text-xl font-bold tracking-[-0.02em] text-white" />
      </div>

      <div className="relative mt-[110px]">
        <h1 className="text-[46px] leading-[1.25] font-bold tracking-[-0.02em]">
          {t("brand.headline1")}
          <br />
          {t("brand.headline2")}
        </h1>
        <p className="mt-5 max-w-[470px] text-base leading-relaxed font-normal text-white/75">{t("brand.body")}</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {LANGS.map((l) => (
            <li
              key={l}
              className="inline-flex h-8 items-center rounded-pill border border-white/15 bg-white/8 px-3 text-[13px] font-semibold"
            >
              {l}
            </li>
          ))}
        </ul>
      </div>

      {/* Sample dish card + QR tile */}
      <div className="relative mt-auto mb-16 w-[248px]">
        <div className="flex items-center gap-3 rounded-card-sm bg-surface p-2.5 text-ink shadow-floating">
          <DishPhoto src="/photo/sam.png" alt="" size={68} radius={10} />
          <div className="min-w-0">
            <p className="text-[15px] font-bold">Samgyeopsal</p>
            <p className="truncate text-[11px] font-medium text-muted">삼겹살 · Grilled pork belly</p>
            <p className="mt-1 flex items-center gap-2">
              <span className="text-[15px] font-extrabold">₩16,000</span>
              <DietTag kind="pork" size="sm">
                Pork
              </DietTag>
            </p>
          </div>
        </div>
        <span className="absolute -top-8 -right-10 inline-flex size-[60px] items-center justify-center rounded-input bg-cream text-forest shadow-card">
          <QrCode size={30} strokeWidth={2} aria-hidden />
        </span>
      </div>

      <p className="relative text-xs font-medium text-white/40">© 2026 Oaziz Menu · {t("brand.city")}</p>
    </aside>
  );
}

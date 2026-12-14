import Link from "next/link";
import { ArrowRight, QrCode } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { CARD_COLORS } from "@/components/owner/qr/card-colors";
import { TableCard } from "@/components/owner/qr/table-card";
import { getQrDirectory } from "@/lib/data/guest";
import { absoluteUrl, paths } from "@/lib/paths";

/**
 * /qr: every live restaurant's table card, the same card owners print from
 * their QR page (restaurant name on top, QR in the middle). For testing: scan a
 * card with a phone, or click it to open that restaurant's guest menu
 * (/menu/<slug>, which asks for a language or goes straight to the menu).
 * Static: the list is cached until a restaurant changes.
 */
export default async function QrDirectoryPage() {
  const restaurants = await getQrDirectory();

  return (
    <main className="mx-auto max-w-[1240px] px-6 pt-10 pb-16">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <Logo size={32} textClassName="text-lg font-bold tracking-[-0.02em] text-ink" />
          <h1 className="mt-6 text-[32px] leading-tight font-extrabold tracking-[-0.025em] text-ink">
            Restaurant QR codes
          </h1>
          <p className="mt-2 max-w-[560px] text-base font-medium text-muted">
            Every restaurant on Oaziz Menu, as its printed table card. Scan a code with your phone, or click a card to
            open that restaurant&apos;s menu.
          </p>
        </div>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-sand px-3 text-sm font-bold text-ink">
          <QrCode size={15} strokeWidth={2.25} aria-hidden />
          {restaurants.length} {restaurants.length === 1 ? "restaurant" : "restaurants"}
        </span>
      </header>

      {restaurants.length === 0 ? (
        <p className="mt-16 text-center text-base font-medium text-muted">No restaurants yet.</p>
      ) : (
        <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(266px,1fr))] justify-items-center gap-x-8 gap-y-12">
          {restaurants.map((r, i) => (
            <li key={r.slug}>
              <Link
                href={paths.guest.restaurant(r.slug)}
                // Only the clicked restaurant is loaded, not every menu on the page.
                prefetch={false}
                aria-label={`Open the menu of ${r.name}`}
                className="group flex flex-col items-center rounded-card outline-none focus-visible:ring-2 focus-visible:ring-terracotta focus-visible:ring-offset-4"
              >
                <TableCard
                  url={absoluteUrl(paths.guest.restaurant(r.slug))}
                  name={r.name}
                  color={CARD_COLORS[i % CARD_COLORS.length]}
                  className="transition duration-200 group-hover:-translate-y-1.5 group-hover:shadow-[0_24px_48px_-12px_rgb(0_0_0/0.35)]"
                />
                <span className="mt-4 w-[266px] text-center">
                  <span className="block truncate text-[15px] font-bold text-ink">{r.originalName}</span>
                  <span className="mt-0.5 block truncate text-[13px] font-medium text-muted">
                    {[r.areaLabel, r.dishCount ? `${r.dishCount} ${r.dishCount === 1 ? "dish" : "dishes"}` : "No menu yet"]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-bold text-terracotta group-hover:underline">
                    Open menu
                    <ArrowRight size={14} strokeWidth={2.5} aria-hidden />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

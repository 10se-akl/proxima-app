"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { FOCUS } from "@/components/ui/recettes";

// Navigation entre les pages d'administration (22/09), comme la barre de
// l'application. Sur téléphone, la rangée défile.
const PAGES = [
  { href: "/admin/candidatures", label: "Inscrits" },
  { href: "/admin/statistiques", label: "Chiffres" },
  { href: "/admin/annonces", label: "Messages" },
  { href: "/admin/retours", label: "Retours" },
  { href: "/admin/projection", label: "Projection" },
  { href: "/admin/logs", label: "Journal" },
  { href: "/admin/maintenance", label: "Maintenance" },
];

const LIEN = `inline-flex min-h-12 shrink-0 items-center rounded-[10px] px-3 text-base font-medium motion-safe:transition-colors ${FOCUS}`;

export function NavigationAdmin() {
  const chemin = usePathname();
  // Sur téléphone, la rangée défile : la page ouverte reste visible.
  const rangee = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const boite = rangee.current;
    const actif = boite?.querySelector<HTMLElement>("[aria-current]");
    if (boite && actif) boite.scrollLeft = actif.offsetLeft - (boite.clientWidth - actif.offsetWidth) / 2;
  }, [chemin]);
  return (
    <nav aria-label="Administration" className="border-b border-gris-clair bg-surface text-ink">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 py-2 sm:px-5 lg:flex-nowrap">
        <Link href="/dashboard" className={`${LIEN} gap-2.5 font-semibold text-ink sm:hover:bg-paper`}>
          <CompyoMark taille={22} variante="mono" />
          Retour à l&apos;application
        </Link>
        <div ref={rangee} className="relative flex w-full gap-1 overflow-x-auto lg:ml-auto lg:w-auto">
          {PAGES.map((p) => {
            const actif = chemin?.startsWith(p.href);
            return (
              <Link
                key={p.href}
                href={p.href}
                aria-current={actif ? "page" : undefined}
                className={`${LIEN} ${actif ? "bg-paper text-lien" : "text-steel sm:hover:bg-paper sm:hover:text-ink"}`}
              >
                {p.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

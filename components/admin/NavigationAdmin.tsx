"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { FOCUS } from "@/components/ui/recettes";

// Navigation entre les pages d'administration (22/09) : un panneau noir,
// comme la barre de l'application (29/12). Sur téléphone, la rangée défile.
const PAGES = [
  { href: "/admin/candidatures", label: "Inscrits" },
  { href: "/admin/statistiques", label: "Chiffres" },
  { href: "/admin/annonces", label: "Messages" },
  { href: "/admin/retours", label: "Retours" },
  { href: "/admin/projection", label: "Projection" },
  { href: "/admin/logs", label: "Journal" },
  { href: "/admin/maintenance", label: "Maintenance" },
];

const LIEN = `inline-flex min-h-12 shrink-0 items-center rounded-full px-5 font-display text-[18px] font-bold motion-safe:transition-colors ${FOCUS}`;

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
    <nav aria-label="Administration" className="sur-nuit m-2 rounded-[28px] !rounded-bl-[8px] bg-nuit text-white">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 p-2 lg:flex-nowrap">
        <Link href="/dashboard" className={`${LIEN} gap-3 !px-3 text-white`}>
          <CompyoMark taille={32} variante="mono" />
          Retour à l&apos;application
        </Link>
        <div ref={rangee} className="relative -mx-2 flex w-[calc(100%+1rem)] gap-1 overflow-x-auto px-2 lg:mx-0 lg:ml-auto lg:w-auto lg:px-0">
          {PAGES.map((p) => {
            const actif = chemin?.startsWith(p.href);
            return (
              <Link
                key={p.href}
                href={p.href}
                aria-current={actif ? "page" : undefined}
                className={`${LIEN} ${actif ? "bg-pret text-[#0E1512]" : "text-white sm:hover:bg-white/15"}`}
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

"use client";

import Link from "next/link";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BoutonInstallerDiscret } from "@/components/pwa/BoutonInstallerDiscret";
import { CentreNotifications } from "@/components/notifications/CentreNotifications";
import { MenuCompte, ouvrirRetour } from "@/components/navigation/MenuCompte";
import { IconePlus } from "@/components/projet/icones";
import { IconeRetours, IconeSortie } from "@/components/ui/Icones";
import { Avatar } from "@/components/ui/Avatar";
import { BOUTON_CLAIR, BOUTON_ICONE } from "@/components/ui/calme";

// ============================================================
// La navigation au style calme (29/12/2026) : une barre blanche, un filet,
// la page ouverte en bleu. Les mêmes portes, dans le même ordre, que la
// navigation des autres écrans : Sidebar.tsx garde les listes, les gestes et
// les feuilles, ici on ne fait qu'afficher. Sidebar choisit l'une ou l'autre
// selon l'écran, le temps qu'Axel valide ce style.
// ============================================================

export type LienNavigation = {
  href: string;
  label: string;
  Icone: (p: { taille?: number }) => JSX.Element;
  actif: boolean;
  /** Le nombre de rappels en retard. */
  retard?: number;
};

type Props = {
  destinations: LienNavigation[];
  aide: LienNavigation[];
  nomArtisan: string;
  /** La cloche est déjà dans la page (« Aujourd'hui »). */
  clocheDansLaPage: boolean;
  libelleCapture: string | null;
  capturer: () => void;
  nouveauProjet: () => void;
  deconnexion: () => void;
};

const FOCUS_DEDANS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lien";

export function NavigationCalme({ destinations, aide, nomArtisan, clocheDansLaPage, libelleCapture, capturer, nouveauProjet, deconnexion }: Props) {
  const nouveau = (
    <li key="nouveau">
      <button
        type="button"
        onClick={capturer}
        aria-label={libelleCapture ? "Ajouter à ce projet" : "Nouveau projet"}
        className={`flex min-h-[4.25rem] w-full flex-col items-center justify-center gap-1 text-steel active:bg-paper ${FOCUS_DEDANS}`}
      >
        <IconePlus className="h-6 w-6" />
        <span className="text-[0.875rem] font-medium leading-none">{libelleCapture ?? "Nouveau"}</span>
      </button>
    </li>
  );
  const onglets = destinations.map((d) => (
    <li key={d.href}>
      <Onglet {...d} />
    </li>
  ));

  return (
    <>
      {/* Téléphone — en haut, le logo et le compte. */}
      <div className="sticky top-0 z-30 flex min-h-16 items-center justify-between border-b border-gris-clair bg-surface pl-4 pr-2 text-ink sm:hidden [padding-top:env(safe-area-inset-top)]">
        <span className="flex items-center gap-2">
          <span aria-hidden>
            <CompyoMark variante="mono" taille={24} />
          </span>
          <span className="text-lg font-semibold">Compyo</span>
        </span>
        <span className="flex items-center">
          {!clocheDansLaPage && <CentreNotifications vers="bas" />}
          <MenuCompte nom={nomArtisan} surDeconnexion={deconnexion} />
        </span>
      </div>

      {/* Téléphone — la barre du bas, sous le pouce. */}
      <nav
        data-barre-bas
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gris-clair bg-surface pb-[env(safe-area-inset-bottom)] sm:hidden"
      >
        <ul className="grid grid-cols-[1.25fr_1fr_1.05fr_1.05fr_0.9fr] items-stretch">{[...onglets.slice(0, 2), nouveau, ...onglets.slice(2)]}</ul>
      </nav>

      {/* Ordinateur et tablette — la même structure, en barre latérale. */}
      <aside className="hidden flex-col justify-between border-r border-gris-clair bg-surface text-ink sm:sticky sm:top-0 sm:flex sm:h-screen sm:w-[15rem] sm:shrink-0 sm:self-start xl:w-[16.5rem]">
        <div className="min-h-0 overflow-y-auto px-3 pb-3 pt-5">
          <div className="flex items-center gap-2.5 px-3">
            <span aria-hidden>
              <CompyoMark variante="mono" taille={26} />
            </span>
            <p className="text-xl font-semibold">Compyo</p>
          </div>
          <button type="button" onClick={nouveauProjet} className={`mt-6 w-full ${BOUTON_CLAIR}`}>
            <IconePlus className="h-5 w-5" /> Nouveau projet
          </button>
          <nav aria-label="Navigation principale" className="mt-6 flex flex-col gap-1">
            {destinations.map((d) => (
              <LienBarre key={d.href} {...d} />
            ))}
          </nav>
          <nav aria-label="Aide et réglages" className="mt-6 flex flex-col gap-1 border-t border-gris-clair pt-6">
            {aide.map((d) => (
              <LienBarre key={d.href} {...d} />
            ))}
            <button
              type="button"
              onClick={ouvrirRetour}
              className={`flex min-h-12 items-center gap-3 rounded-[10px] px-3 text-left text-base text-steel hover:bg-paper hover:text-ink motion-safe:transition-colors ${FOCUS_DEDANS}`}
            >
              <IconeRetours taille={20} /> Donner mon avis
            </button>
          </nav>
        </div>

        <div className="border-t border-gris-clair px-3 py-3">
          <div className="flex items-center gap-3 px-3 py-1">
            <Avatar nom={nomArtisan || "?"} taille={36} className="!font-semibold" />
            <p className="line-clamp-2 min-w-0 break-words text-base font-medium text-ink">{nomArtisan}</p>
          </div>
          <div className="mt-1 flex items-center gap-1">
            {!clocheDansLaPage && <CentreNotifications />}
            <ThemeToggle className={BOUTON_ICONE} />
            <BoutonInstallerDiscret compact className={BOUTON_ICONE} />
            <button type="button" onClick={deconnexion} title="Se déconnecter" aria-label="Se déconnecter" className={BOUTON_ICONE}>
              <IconeSortie taille={20} />
            </button>
            <Link href="/contact" className={`ml-auto flex min-h-12 items-center rounded-[10px] px-3 text-sm text-steel hover:bg-paper hover:text-ink motion-safe:transition-colors ${FOCUS_DEDANS}`}>
              Contact
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}

function LienBarre({ href, label, Icone, actif, retard = 0 }: LienNavigation) {
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={`flex min-h-12 items-center gap-3 rounded-[10px] px-3 text-base motion-safe:transition-colors ${FOCUS_DEDANS} ${
        actif ? "bg-paper font-semibold text-lien" : "text-steel hover:bg-paper hover:text-ink"
      }`}
    >
      <Icone taille={20} />
      <span className="flex-1">{label}</span>
      {retard > 0 && (
        <>
          <span aria-hidden className="text-sm font-semibold tabular-nums text-alerte-orange">
            {retard}
          </span>
          <span className="sr-only">, {retard} en retard</span>
        </>
      )}
    </Link>
  );
}

function Onglet({ href, label, Icone, actif, retard = 0 }: LienNavigation) {
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={`flex min-h-[4.25rem] flex-col items-center justify-center gap-1 active:bg-paper motion-safe:transition-colors ${FOCUS_DEDANS} ${
        actif ? "text-lien" : "text-steel"
      }`}
    >
      <span className="relative">
        <Icone taille={24} />
        {retard > 0 && (
          <span
            aria-hidden
            className="absolute -right-3.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-alerte-orange px-1 text-[0.875rem] font-semibold leading-none tabular-nums text-surface"
          >
            {retard}
          </span>
        )}
      </span>
      {/* 25/10 (audit) : police agrandie à 130 %, le libellé passe à la ligne
          plutôt que de sortir de sa colonne. */}
      <span className={`max-w-full text-center text-[0.875rem] leading-none [overflow-wrap:anywhere] ${actif ? "font-semibold" : "font-medium"}`}>{label}</span>
      {retard > 0 && <span className="sr-only">, {retard} en retard</span>}
    </Link>
  );
}

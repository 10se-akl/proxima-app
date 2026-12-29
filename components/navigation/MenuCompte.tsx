"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Feuille } from "@/components/projet/Feuille";
import { IconeChevron } from "@/components/projet/icones";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BoutonInstallerDiscret } from "@/components/pwa/BoutonInstallerDiscret";
import { IconeGuide, IconeParametres, IconeRetours } from "@/components/ui/Icones";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { BOUTON_ICONE, BOUTON_TEXTE, GROUPE, LIGNE as RECETTE_LIGNE, OUVRE, SECONDAIRE, TUILE_ICONE } from "@/components/ui/recettes";

const LIGNE = `w-full text-left text-base text-ink ${RECETTE_LIGNE} ${OUVRE}`;

// ============================================================
// Le compte (refonte 03/10 — duel B, lot 1).
//
// Paramètres, le guide et l'avis ne servent pas tous les jours : sur
// téléphone, ils quittent la feuille « Plus » et passent derrière un
// avatar, en haut à droite, à côté de la cloche. L'avatar ouvre la feuille
// « Compte » : Paramètres, Guide, Donner mon avis, puis le thème,
// l'installation et la déconnexion (toujours précédée d'une question).
// La barre du bas ne garde que des destinations quotidiennes.
//
// Sur ordinateur, aucun menu ne s'ouvre : les mêmes liens sont à un clic,
// dans la barre latérale.
// ============================================================

/** Ouvre la feuille « Faire un retour » (components/dashboard/BoutonRetour.tsx). */
export function ouvrirRetour() {
  window.dispatchEvent(new CustomEvent("compyo:ouvrir-retour"));
}

/** « Gérard Martin » → « GM » ; une adresse e-mail → sa première lettre. */
export function initialesCompte(nom: string): string {
  const propre = nom.trim();
  if (!propre) return "?";
  if (propre.includes("@")) return propre[0].toUpperCase();
  const mots = propre.split(/\s+/).filter(Boolean);
  if (mots.length === 1) return mots[0].slice(0, 2).toUpperCase();
  return (mots[0][0] + mots[mots.length - 1][0]).toUpperCase();
}

const LIENS = [
  { href: "/dashboard/parametres", label: "Paramètres", Icone: IconeParametres },
  { href: "/dashboard/guide", label: "Guide", Icone: IconeGuide },
];

const estDans = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Téléphone : l'avatar de la barre du haut, et sa feuille « Compte ». */
export function MenuCompte({ nom, surDeconnexion }: { nom: string; surDeconnexion: () => void }) {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);

  // Changer de page ferme la feuille.
  useEffect(() => {
    setOuvert(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        aria-label="Compte"
        className="grid h-12 w-12 place-items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lien"
      >
        {/* Un petit visuel dans une grande cible (règle 17). */}
        <span
          aria-hidden
          className="grid h-9 w-9 place-items-center rounded-full bg-paper-warm text-sm font-semibold text-ink"
        >
          {initialesCompte(nom)}
        </span>
      </button>

      <Feuille ouverte={ouvert} titre="Compte" surFermer={() => setOuvert(false)}>
        {nom && <p className={`mb-3 truncate px-1 ${SECONDAIRE}`}>{nom}</p>}
        <ul className={GROUPE}>
          {LIENS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setOuvert(false)}
                aria-current={estDans(pathname, l.href) ? "page" : undefined}
                className={LIGNE}
              >
                <span className={TUILE_ICONE}>
                  <l.Icone taille={20} />
                </span>
                <span className={`flex-1 ${estDans(pathname, l.href) ? "font-semibold" : ""}`}>{l.label}</span>
                <IconeChevron className="h-5 w-5 text-steel" />
              </Link>
            </li>
          ))}
          {/* 23/10 — demande d'Axel : sur téléphone, rien ne ramenait au site
              (présentation, tarifs, questions fréquentes). « / » ne renvoie
              pas un compte connecté vers l'appli (middleware.ts). */}
          <li>
            <Link
              href="/"
              onClick={() => setOuvert(false)}
              className={LIGNE}
            >
              <span aria-hidden className={TUILE_ICONE}>
                <CompyoMark variante="mono" taille={20} />
              </span>
              <span className="flex-1">Voir le site Compyo</span>
              <IconeChevron className="h-5 w-5 text-steel" />
            </Link>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                setOuvert(false);
                ouvrirRetour();
              }}
              className={LIGNE}
            >
              <span className={TUILE_ICONE}>
                <IconeRetours taille={20} />
              </span>
              <span className="flex-1">Donner mon avis</span>
              <IconeChevron className="h-5 w-5 text-steel" />
            </button>
          </li>
        </ul>

        <div className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-1 text-ink">
            <ThemeToggle className={BOUTON_ICONE} />
            <BoutonInstallerDiscret
              compact
              className={BOUTON_ICONE}
            />
          </div>
          {/* La confirmation reste dans surDeconnexion (Sidebar.tsx). */}
          <button
            type="button"
            onClick={surDeconnexion}
            className={`-mr-3 ${BOUTON_TEXTE}`}
          >
            Se déconnecter
          </button>
        </div>
      </Feuille>
    </>
  );
}

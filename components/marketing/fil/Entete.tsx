"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/marketing/fil/Lien";
import { usePathname } from "next/navigation";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MENU, NAV, useConnecte, usePreparerInscription } from "@/components/marketing/navigation";
import { PolicesSite } from "./PolicesSite";

// ============================================================
// L'en-tête du site public (« Le fil », 28/12/2026).
//
// Sur ordinateur : quatre liens, la connexion, l'essai. Sur téléphone : le
// logo, l'essai, et un bouton « Menu » écrit en toutes lettres. Le menu est
// un <dialog> : le navigateur garde le doigt et le clavier dedans, Échap le
// ferme, et le bouton « Menu » reprend le focus — rien à réécrire.
// La carte mentale n'est plus dans le menu : la page est vide tant qu'aucun
// artisan n'a envoyé de retour (elle reste à son adresse).
// ============================================================

function Logo() {
  return (
    <Link href="/" className="fil-logo" aria-label="Compyo, accueil">
      <CompyoMark taille={36} variante="mono" />
      <span aria-hidden="true">Compyo</span>
    </Link>
  );
}

export function Entete() {
  const connecte = useConnecte();
  const chemin = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const fermer = () => menu.current?.close();

  usePreparerInscription();

  // On change de page depuis le menu : il se ferme.
  useEffect(() => {
    menu.current?.close();
  }, [chemin]);

  return (
    <header className="fil-entete">
      <PolicesSite />
      <div className="fil-cadre fil-barre">
        <Logo />
        <nav aria-label="Principal" className="fil-nav">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} aria-current={chemin === l.href ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        {connecte ? (
          <Link className="fil-bouton petit fil-espace" href="/dashboard">
            Mon espace
          </Link>
        ) : (
          <>
            <Link className="fil-connexion" href="/login">
              Connexion
            </Link>
            <Link className="fil-bouton petit fil-essai" href="/demander-acces">
              Essayer gratuitement
            </Link>
          </>
        )}
        <button type="button" className="fil-ouvrir" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </div>

      <dialog ref={menu} className="fil-menu" aria-label="Menu">
        <div className="fil-cadre fil-barre w-full">
          <Logo />
          <button type="button" className="fil-ouvrir" onClick={fermer}>
            Fermer
          </button>
        </div>
        <ul className="fil-cadre w-full">
          {MENU.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={fermer} aria-current={chemin === l.href ? "page" : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="fil-cadre fil-menu-bas w-full">
          <div className="fil-menu-ligne">
            {connecte ? <span>Clair ou sombre</span> : <Link href="/login">Connexion</Link>}
            <ThemeToggle className="fil-theme" />
          </div>
          <Link className="fil-bouton" href={connecte ? "/dashboard" : "/demander-acces"} onClick={fermer}>
            {connecte ? "Mon espace" : "Essayer gratuitement"}
          </Link>
        </div>
      </dialog>
    </header>
  );
}

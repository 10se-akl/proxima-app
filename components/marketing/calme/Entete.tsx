"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "@/components/marketing/fil/Lien";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { MENU, NAV, useConnecte, usePreparerInscription } from "@/components/marketing/navigation";

// L'en-tête du style calme (29/12/2026) : une barre blanche, un filet. Les
// mêmes liens que l'en-tête des autres pages (components/marketing/navigation.ts).
// Le menu du téléphone est un <dialog> : le navigateur garde le doigt et le
// clavier dedans, Échap le ferme, et le bouton « Menu » reprend le focus.

function Logo() {
  return (
    <Link href="/" className="k-logo" aria-label="Compyo, accueil">
      <CompyoMark taille={26} variante="mono" />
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
  useEffect(() => {
    menu.current?.close();
  }, [chemin]);

  return (
    <header className="k-entete">
      <div className="k-cadre k-barre">
        <Logo />
        <nav aria-label="Principal" className="k-nav">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        {connecte ? (
          <Link className="k-bouton" href="/dashboard">
            Mon espace
          </Link>
        ) : (
          <>
            <Link className="k-connexion" href="/login">
              Connexion
            </Link>
            <Link className="k-bouton" href="/demander-acces">
              Essayer<span className="k-large">&nbsp;gratuitement</span>
            </Link>
          </>
        )}
        <button type="button" className="k-ouvrir" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          Menu
        </button>
      </div>

      <dialog ref={menu} className="k-menu" aria-label="Menu">
        <div className="k-cadre k-barre">
          <Logo />
          <button type="button" className="k-ouvrir" onClick={fermer}>
            Fermer
          </button>
        </div>
        <ul className="k-cadre">
          {MENU.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={fermer} aria-current={chemin === l.href ? "page" : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
          {!connecte && (
            <li>
              <Link href="/login">Connexion</Link>
            </li>
          )}
        </ul>
        <div className="k-cadre k-menu-bas">
          <Link className="k-bouton" href={connecte ? "/dashboard" : "/demander-acces"} onClick={fermer}>
            {connecte ? "Mon espace" : "Essayer gratuitement"}
          </Link>
          <ThemeToggle className="k-theme" />
        </div>
      </dialog>
    </header>
  );
}

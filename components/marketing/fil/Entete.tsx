"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/marketing/fil/Lien";
import { usePathname, useRouter } from "next/navigation";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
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

const NAV = [
  { href: "/fonctionnalites", label: "Ce que ça fait" },
  { href: "/metiers", label: "Métiers" },
  { href: "/comment-ca-fonctionne", label: "Comment ça marche" },
  { href: "/questions-frequentes", label: "Questions" },
];
const MENU = [
  { href: "/", label: "Accueil" },
  ...NAV,
  { href: "/beta", label: "Prix et bêta" },
  { href: "/a-propos", label: "Qui est derrière" },
  { href: "/installer", label: "Installer" },
  { href: "/contact", label: "Contact" },
];

/** Un compte est-il connecté ? null : on ne sait pas encore.
 *  Supabase (≈ 65 Ko) n'est chargé que si un cookie de session existe : un
 *  visiteur anonyme, presque tous, n'a rien à télécharger. Même repère que
 *  la mesure d'audience (app/api/visite/route.ts). */
function useConnecte() {
  const [connecte, setConnecte] = useState<boolean | null>(null);
  useEffect(() => {
    const cookie = document.cookie.split("; ").some((c) => c.startsWith("sb-") && c.includes("-auth-token"));
    if (!cookie) {
      setConnecte(false);
      return;
    }
    let annule = false;
    import("@/lib/supabase/client").then(({ createClient }) =>
      createClient()
        .auth.getUser()
        .then(({ data }) => {
          if (!annule) setConnecte(Boolean(data.user));
        })
    );
    return () => {
      annule = true;
    };
  }, []);
  return connecte;
}

function Logo() {
  return (
    <Link href="/" className="fil-logo" aria-label="Compyo, accueil">
      <CompyoMark taille={32} />
      <span aria-hidden="true">Compyo</span>
    </Link>
  );
}

export function Entete() {
  const connecte = useConnecte();
  const chemin = usePathname();
  const menu = useRef<HTMLDialogElement>(null);
  const fermer = () => menu.current?.close();

  // L'inscription est la seule page préparée d'avance, une fois la page
  // affichée et tranquille, et jamais si le téléphone économise ses données.
  const router = useRouter();
  useEffect(() => {
    const reseau = (navigator as { connection?: { saveData?: boolean } }).connection;
    if (chemin === "/demander-acces" || reseau?.saveData) return;
    const attente = setTimeout(() => router.prefetch("/demander-acces"), 4000);
    return () => clearTimeout(attente);
  }, [chemin, router]);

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
          <Link className="fil-bouton petit" href="/dashboard">
            Mon espace
          </Link>
        ) : (
          <>
            <Link className="fil-connexion" href="/login">
              Connexion
            </Link>
            <Link className="fil-bouton petit" href="/demander-acces">
              Essayer<span className="hidden sm:inline">&nbsp;gratuitement</span>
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

"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

// Ce que les deux en-têtes du site partagent (les pages publiques et celles du compte) :
// les mêmes liens, le même repère de connexion, la même page préparée.

export const NAV = [
  { href: "/fonctionnalites", label: "Ce que ça fait" },
  { href: "/metiers", label: "Métiers" },
  { href: "/comment-ca-fonctionne", label: "Comment ça marche" },
  { href: "/questions-frequentes", label: "Questions" },
];
export const MENU = [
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
export function useConnecte() {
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

/** L'inscription est la seule page préparée d'avance, une fois la page
 *  affichée et tranquille, et jamais si le téléphone économise ses données. */
export function usePreparerInscription() {
  const chemin = usePathname();
  const router = useRouter();
  useEffect(() => {
    const reseau = (navigator as { connection?: { saveData?: boolean } }).connection;
    if (chemin === "/demander-acces" || reseau?.saveData) return;
    const attente = setTimeout(() => router.prefetch("/demander-acces"), 4000);
    return () => clearTimeout(attente);
  }, [chemin, router]);
}

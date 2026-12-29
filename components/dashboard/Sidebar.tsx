"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { FeuilleCapture } from "@/components/navigation/FeuilleCapture";
import { Navigation } from "./Navigation";
import { IconeAccueil, IconeDossier, IconeFacture, IconeCalendrier, IconeGuide, IconeParametres } from "@/components/ui/Icones";

// ============================================================
// La navigation de l'application (26/09 — « moins mais mieux », lot A).
//
// Avant : sur téléphone, un bouton menu en haut à droite ouvrait dix
// entrées de même poids. Navigation cachée, trop riche, hors de portée du
// pouce — le pire cas pour un artisan qui tient son téléphone d'une main,
// au soleil, avec des gants (recherche-douleurs-artisans.md).
//
// Maintenant, sur téléphone, une barre fixe en bas de l'écran :
//   Aujourd'hui · Projets · [+] · Planning · Argent
// Le [+] ouvre la capture d'un nouveau projet (ou d'une note) ; c'est une
// action, pas une destination. Sur une fiche projet, il ajoute à ce
// projet (voir VueProjet.tsx, qui intercepte l'évènement
// « compyo:capture »). Devis, Factures et Bilan sont dans le pied de la
// page Argent ; les notes, dans la cloche (« Voir toutes les notes ») et
// dans le [+] (« Une note ou un rappel »).
//
// Refonte (03/10 — duel B, lot 1) : Paramètres, le guide et l'avis ne
// servent pas tous les jours. Sur téléphone, ils passent derrière l'avatar
// en haut à droite (components/navigation/MenuCompte.tsx), avec le thème,
// l'installation et la déconnexion. Sur ordinateur, ils sont à un clic en
// bas de la barre latérale, sans menu qui s'ouvre. La Carte mentale sort
// de l'application : /carte-mentale reste publique, liée depuis le site
// vitrine. Équipe vit dans Paramètres.
//
// Sur ordinateur, la même structure dans la barre latérale : les
// destinations en haut, le reste en plus petit sous un séparateur.
//
// Plafond : quatre destinations plus la capture. Pas une de plus.
// ============================================================

// Audit sécurité (05/09) — le service worker (voir public/sw.js) a mis en
// cache, jusqu'ici, le HTML rendu de /dashboard/* (Server Components avec
// de vraies données d'organisation : noms clients, montants de devis...)
// sans jamais le purger à la déconnexion. La logique du service worker est
// corrigée à la source (ces pages ne sont plus jamais écrites en cache),
// mais un artisan qui se déconnecte AVANT que le nouveau service worker
// n'ait pris le relais aurait encore l'ancien cache sur son appareil —
// purge immédiate ici, en plus, pour ne pas dépendre uniquement du délai
// de mise à jour du service worker. Best-effort : l'API Cache peut être
// indisponible (navigateur privé, contexte non sécurisé) sans que ça doive
// jamais bloquer la déconnexion elle-même.
async function purgerCachePagesHorsLigne() {
  if (typeof caches === "undefined") return;
  try {
    const noms = await caches.keys();
    await Promise.all(
      noms.filter((nom) => nom.startsWith("compyo-") && nom.endsWith("-pages")).map((nom) => caches.delete(nom))
    );
  } catch {
    // Non bloquant — la déconnexion elle-même a déjà réussi à ce stade.
  }
}

// 23/10 — demande d'Axel : sur ordinateur, le Guide et les Paramètres
// étaient deux petits mots en bas de la barre (« Paramètres · Guide ·
// Avis »), on ne les voyait pas. Ils deviennent des liens de la barre,
// sous les destinations, avec leur icône. Sur téléphone, ils restent dans
// le menu du compte (MenuCompte).
// Le site (présentation, tarifs, questions) suit, avec le logo : avant, un
// « Site vitrine » de 12 px tout en bas.
const IconeSite = ({ taille = 19 }: { taille?: number }) => (
  <span aria-hidden>
    <CompyoMark taille={taille} />
  </span>
);
const AIDE_ET_REGLAGES = [
  { href: "/dashboard/guide", label: "Guide", Icone: IconeGuide },
  { href: "/dashboard/parametres", label: "Paramètres", Icone: IconeParametres },
  { href: "/", label: "Le site Compyo", Icone: IconeSite },
];

const DESTINATIONS = [
  { href: "/dashboard", label: "Aujourd'hui", Icone: IconeAccueil },
  { href: "/dashboard/demandes", label: "Projets", Icone: IconeDossier },
  { href: "/dashboard/planning", label: "Planning", Icone: IconeCalendrier },
];

function estActif(pathname: string, href: string) {
  return href === "/dashboard" ? pathname === "/dashboard" : pathname === href || pathname.startsWith(`${href}/`);
}

// Argent est actif sur ses propres pages et sur celles de son pied : on
// sait toujours où l'on est.
const ARGENT = { href: "/dashboard/argent", label: "Argent", Icone: IconeFacture };
const PAGES_ARGENT = ["/dashboard/argent", "/dashboard/devis", "/dashboard/factures", "/dashboard/bilan"];
const argentActif = (pathname: string) => PAGES_ARGENT.some((h) => estActif(pathname, h));

export function Sidebar({ nomArtisan, nbEnRetard = 0 }: { nomArtisan: string; nbEnRetard?: number }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [captureOuverte, setCaptureOuverte] = useState(false);

  // Une page peut prendre la capture à son compte (la fiche projet ajoute à
  // son projet) ; sinon, la feuille « Nouveau projet ». D'autres écrans
  // (états vides) ouvrent la même feuille par « compyo:ouvrir-capture ».
  function capturer() {
    const nonInterceptee = window.dispatchEvent(new CustomEvent("compyo:capture", { cancelable: true }));
    if (nonInterceptee) setCaptureOuverte(true);
  }

  // 27/09 (Axel) — « c'est le même bouton que pour créer un projet, pas
  // instinctif » : sur la fiche, le [+] du téléphone ajoute au projet, il
  // le dit donc (« Ajouter »). La page qui le prend à son compte pose le
  // libellé (voir VueProjet). Sur ordinateur, « Nouveau projet » crée
  // toujours un projet : les boutons d'ajout y sont déjà dans le Carnet.
  const [libelleCapture, setLibelleCapture] = useState<string | null>(null);
  useEffect(() => {
    const lire = () => setLibelleCapture(document.documentElement.dataset.captureLibelle ?? null);
    lire();
    window.addEventListener("compyo:capture-libelle", lire);
    return () => window.removeEventListener("compyo:capture-libelle", lire);
  }, []);
  useEffect(() => {
    const ouvrir = () => setCaptureOuverte(true);
    window.addEventListener("compyo:ouvrir-capture", ouvrir);
    return () => window.removeEventListener("compyo:ouvrir-capture", ouvrir);
  }, []);

  // Changer de page ferme la feuille.
  useEffect(() => {
    setCaptureOuverte(false);
  }, [pathname]);

  async function handleLogout() {
    // Sprint Robustesse (30/08) — confirmation avant déconnexion : un doigt
    // qui touche la mauvaise icône ne déconnecte pas l'artisan sans qu'il
    // l'ait voulu.
    if (!window.confirm("Se déconnecter de Compyo ?")) return;
    await supabase.auth.signOut();
    await purgerCachePagesHorsLigne();
    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <Navigation
        destinations={[...DESTINATIONS, ARGENT].map((l) => ({
          ...l,
          actif: l.href === ARGENT.href ? argentActif(pathname) : estActif(pathname, l.href),
          retard: l.href === "/dashboard" ? nbEnRetard : 0,
        }))}
        aide={AIDE_ET_REGLAGES.map((l) => ({ ...l, actif: l.href !== "/" && estActif(pathname, l.href) }))}
        nomArtisan={nomArtisan}
        // 05/11/2026 — « Aujourd'hui » a sa cloche dans son bandeau.
        clocheDansLaPage={pathname === "/dashboard"}
        libelleCapture={libelleCapture}
        capturer={capturer}
        nouveauProjet={() => setCaptureOuverte(true)}
        deconnexion={handleLogout}
      />
      <FeuilleCapture ouverte={captureOuverte} surFermer={() => setCaptureOuverte(false)} />
    </>
  );
}

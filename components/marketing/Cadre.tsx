"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Entete } from "./fil/Entete";
import { Pied } from "./fil/Pied";
import "./fil/fil.css";

// ============================================================
// Le cadre commun des pages du site vitrine (24/09) : l'en-tête, le pied
// de page, et la révélation au défilement.
//
// Ces trois morceaux vivaient dans LandingPage.tsx, avec toute l'ancienne
// page d'accueil (animation d'intro, démo interactive, cartes…). Chaque
// page du site qui importait l'en-tête embarquait donc aussi ce code, qui
// n'était plus affiché nulle part. Ils ont désormais leur propre fichier.
// ============================================================

// ============================================================
// Révélation discrète au défilement — CSS pur (voir globals.css), pas de
// dépendance externe. Chaque section entre dans le viewport une seule
// fois, avec un léger fondu + glissement. Respecte prefers-reduced-motion
// nativement (la classe .reveal n'a d'effet que si l'utilisateur n'a pas
// demandé de réduire les animations, voir globals.css).
// ============================================================
// useLayoutEffect n'existe pas côté serveur (React le signale) : même
// effet, sans l'avertissement.
const useEffetAvantAffichage = typeof window === "undefined" ? useEffect : useLayoutEffect;

// 25/09 — Le contenu n'est plus caché avant le JavaScript. Avant, `.reveal`
// mettait tout à opacity 0 dès le HTML : sur une 4G moyenne, le titre de
// chaque page intérieure attendait le chargement des scripts pour
// apparaître (mesuré : l'« élément le plus grand » vu par Google était le
// logo de l'en-tête, pas le titre), et un script en échec laissait la page
// blanche. Maintenant le masque ne s'applique qu'une fois la page prête
// (classe `reveal-pret` sur <html>, voir globals.css), et ce qui est déjà
// à l'écran à ce moment-là est marqué visible avant le premier affichage :
// rien ne clignote, seul ce qui est plus bas apparaît en glissant.
function useRevealOnScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);

  useEffetAvantAffichage(() => {
    const noeud = ref.current;
    if (!noeud) return;
    document.documentElement.classList.add("reveal-pret");
    const r = noeud.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) {
      setVisible(true);
      return;
    }
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setVisible(true);
          observateur.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observateur.observe(noeud);
    return () => observateur.disconnect();
  }, []);

  return { ref, className: `reveal ${visible ? "is-visible" : ""}` };
}

// Volontairement toujours un <div> plutôt qu'un composant polymorphe :
// plus simple à typer correctement en TypeScript strict, et un div en
// display inline-flex (voir Resultats plus bas) rend visuellement
// identique à un <span>.
export function Reveal({
  delay,
  className = "",
  children,
}: {
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  const { ref, className: classeReveal } = useRevealOnScroll<HTMLDivElement>();
  // "delay" peut valoir 0 (premier élément d'une liste, i * décalage) —
  // un simple `delay && ...` le traiterait comme absent (0 est falsy en
  // JS) sans que ça change quoi que ce soit visuellement ici, mais autant
  // écrire la vérification correctement plutôt que de compter sur la
  // coïncidence que 0ms est de toute façon la valeur par défaut.
  const style = delay !== undefined ? { transitionDelay: `${delay}ms` } : undefined;
  return (
    <div ref={ref} className={`${classeReveal} ${className}`} style={style}>
      {children}
    </div>
  );
}

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[11px] tracking-[0.2em] uppercase text-steel mb-3">
      {children}
    </p>
  );
}

// ============================================================
// L'en-tête et le pied de page vivent dans fil/ depuis « Le fil »
// (28/12/2026) : fil/Entete.tsx et fil/Pied.tsx. Les pages passent par
// PageFil (fil/Fil.tsx). Ces deux noms restent pour la carte mentale et
// pour les anciens écrans qui ne sont plus affichés.
// ============================================================
export function Header(_: { ctaTelephone?: boolean; masquerToggleTheme?: boolean } = {}) {
  return <Entete />;
}

export function Footer() {
  return <Pied />;
}

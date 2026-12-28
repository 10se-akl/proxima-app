"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// ============================================================
// Le seul mouvement du site : les bulles arrivent quand on descend, comme
// un message qui tombe (fil.css, « le mouvement »).
//
// - Rien n'est caché par défaut : sans JavaScript, tout est là. On ne met
//   en attente que les bulles encore SOUS l'écran, donc jamais ce qu'on lit
//   déjà, et jamais le titre (la page s'affiche aussi vite qu'avant).
// - `prefers-reduced-motion` : rien ne bouge.
// - Une bulle arrive une fois, un peu avant d'entrer à l'écran : on ne doit
//   jamais attendre pour lire, même en faisant défiler vite.
// ============================================================
export function Arrivees() {
  const chemin = usePathname();

  // La barre d'écriture (Fil.tsx, Appel) attend qu'on ait quitté le premier
  // écran, où le bouton est déjà là.
  useEffect(() => {
    const page = document.querySelector(".fil-page");
    const premier = page?.firstElementChild;
    if (!page || !premier || !("IntersectionObserver" in window)) {
      page?.classList.remove("fil-haut-de-page");
      return;
    }
    const guet = new IntersectionObserver(([v]) => page.classList.toggle("fil-haut-de-page", v.isIntersecting), {
      rootMargin: "-45% 0px 0px 0px",
    });
    guet.observe(premier);
    return () => guet.disconnect();
  }, [chemin]);

  useEffect(() => {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bas = window.innerHeight;
    const enAttente = [...document.querySelectorAll<HTMLElement>(".fil-page :is(.fil-fil,.fil-scene) .fil-bulle")].filter(
      (b) => b.getBoundingClientRect().top > bas
    );
    const arrive = (b: Element) => b.classList.remove("fil-attend");
    const guet = new IntersectionObserver(
      (vues) => {
        for (const v of vues) {
          // Entrée à l'écran, ou déjà dépassée (un lien vers une ancre).
          if (v.isIntersecting || v.boundingClientRect.top < 0) {
            arrive(v.target);
            guet.unobserve(v.target);
          }
        }
      },
      { rootMargin: "0px 0px 60px 0px" }
    );
    for (const b of enAttente) {
      b.classList.add("fil-attend");
      guet.observe(b);
    }
    return () => {
      guet.disconnect();
      enAttente.forEach(arrive);
    };
  }, [chemin]);

  return null;
}

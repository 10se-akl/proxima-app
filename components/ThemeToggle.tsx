"use client";

import { useEffect, useState } from "react";
import { IconeLune, IconeSoleil } from "@/components/ui/Icones";

const CLE_STOCKAGE = "compyo-mode-sombre";

// Vrai mode sombre (palette de couleurs différente, voir globals.css et
// tailwind.config.ts) — à ne pas confondre avec l'ancien "Atténuer la
// luminosité" du dashboard (components/dashboard/ModeNuitToggle.tsx), qui
// reste un voile semi-transparent indépendant, gardé tel quel pour ceux
// qui veulent assombrir encore davantage même en mode sombre. Composant
// partagé entre le site vitrine (Header) et l'app (Sidebar) : un seul
// endroit à maintenir, une seule préférence, cohérente partout.
export function ThemeToggle({ className }: { className?: string }) {
  const [actif, setActif] = useState(false);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    // Le script anti-flash dans app/layout.tsx a déjà appliqué la classe
    // .dark avant ce rendu si besoin — on lit juste le même état ici pour
    // que le bouton affiche la bonne icône dès le départ.
    setActif(document.documentElement.classList.contains("dark"));
    setPret(true);
  }, []);

  function basculer() {
    const nouveau = !actif;
    setActif(nouveau);
    document.documentElement.classList.toggle("dark", nouveau);
    localStorage.setItem(CLE_STOCKAGE, nouveau ? "1" : "0");
    // Design v3 : la barre d'état du téléphone suit, dans l'application.
    // Le site public a ses propres couleurs (« Le fil », 28/12/2026).
    const site = document.documentElement.classList.contains("site-fil");
    const barre = site ? (nouveau ? "#13181C" : "#FFFFFF") : nouveau ? "#1B2023" : "#F3F2ED";
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", barre));
  }

  // Évite un flash "mauvais état" avant que la préférence sauvegardée soit lue.
  if (!pret) {
    return (
      <span className={className} aria-hidden style={{ visibility: "hidden" }}>
        <IconeLune taille={19} />
      </span>
    );
  }

  return (
    <button
      onClick={basculer}
      aria-label={actif ? "Passer en mode clair" : "Passer en mode sombre"}
      title={actif ? "Mode clair" : "Mode sombre"}
      className={className ?? "text-ink/60 hover:text-ink transition-colors"}
    >
      {actif ? <IconeSoleil taille={19} /> : <IconeLune taille={19} />}
    </button>
  );
}

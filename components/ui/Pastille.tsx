import type { ReactNode } from "react";

// ============================================================
// L'icône devant une ligne ou un titre : grise dans un carré clair. La
// couleur ne reste que si elle dit quelque chose : vert (validé, payé),
// ambre (à faire). Elle double toujours un mot, jamais seule.
// ============================================================

export type CouleurPastille = "bleu" | "vert" | "violet" | "orange" | "signal";

const COULEUR: Record<CouleurPastille, string> = {
  bleu: "text-steel",
  vert: "text-succes",
  violet: "text-steel",
  orange: "text-alerte-orange",
  signal: "text-signal-fonce",
};

const TAILLES = {
  petite: "h-9 w-9",
  moyenne: "h-10 w-10",
  grande: "h-11 w-11",
  tuile: "h-10 w-10",
} as const;

export function Pastille({
  couleur,
  variante = "plein",
  taille = "moyenne",
  children,
  className = "",
}: {
  couleur: CouleurPastille;
  /** « neutre » : la couleur n'a pas de sens ici. */
  variante?: "plein" | "doux" | "neutre";
  taille?: keyof typeof TAILLES;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-[10px] bg-paper ${TAILLES[taille]} ${variante === "neutre" ? "text-steel" : COULEUR[couleur]} ${className}`}
    >
      {children}
    </span>
  );
}

/** L'étiquette d'une étape (« Devis envoyé », « En cours »). */
export const CLASSE_ETIQUETTE: Record<CouleurPastille, string> = COULEUR;

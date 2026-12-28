import type { ReactNode } from "react";

// ============================================================
// La pastille d'icône (refonte visuelle 04/10, maquette d'Axel).
//
// Une couleur par sorte de chose, la même partout : bleu pour les
// rendez-vous, vert pour les devis, violet pour les factures, orange pour
// ce qui attend un geste, terracotta pour l'action principale. On repère
// la ligne avant de la lire. La couleur double toujours un mot, jamais
// seule (règle 11 de docs/langage-interface.md).
//   "plein" : disque de couleur, icône blanche (compteurs, actions) ;
//   "doux"  : fond teinté, icône de la couleur (titres de bloc).
// ============================================================

export type CouleurPastille = "bleu" | "vert" | "violet" | "orange" | "signal";

const PLEIN: Record<CouleurPastille, string> = {
  bleu: "bg-bleu text-white dark:text-nuit",
  vert: "bg-succes text-white dark:text-nuit",
  violet: "bg-violet text-white dark:text-nuit",
  orange: "bg-alerte-orange text-white dark:text-nuit",
  signal: "bg-signal text-white",
};

const DOUX: Record<CouleurPastille, string> = {
  bleu: "bg-bleu-fond text-bleu",
  vert: "bg-succes-fond text-succes",
  violet: "bg-violet-fond text-violet",
  orange: "bg-alerte-fond text-alerte-orange",
  signal: "bg-signal-fond text-signal-fonce",
};

const TAILLES = {
  petite: "h-9 w-9 rounded-full",
  moyenne: "h-12 w-12 rounded-full",
  grande: "h-12 w-12 rounded-full sm:h-14 sm:w-14",
  tuile: "h-10 w-10 rounded-full sm:h-14 sm:w-14",
} as const;

export function Pastille({
  couleur,
  variante = "plein",
  taille = "moyenne",
  children,
  className = "",
}: {
  couleur: CouleurPastille;
  /** « neutre » (design v3) : creux, icône à l'encre — la couleur n'a pas de sens ici. */
  variante?: "plein" | "doux" | "neutre";
  taille?: keyof typeof TAILLES;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center ${TAILLES[taille]} ${variante === "plein" ? PLEIN[couleur] : variante === "neutre" ? "bg-paper-warm text-ink" : DOUX[couleur]} ${className}`}
    >
      {children}
    </span>
  );
}

/** L'étiquette d'une étape (« Devis envoyé », « En cours ») : fond teinté,
 *  texte de la même couleur. */
export const CLASSE_ETIQUETTE: Record<CouleurPastille, string> = {
  bleu: "bg-bleu-fond text-bleu",
  vert: "bg-succes-fond text-succes",
  violet: "bg-violet-fond text-violet",
  orange: "bg-alerte-fond text-alerte-orange",
  signal: "bg-signal-fond text-signal-fonce",
};

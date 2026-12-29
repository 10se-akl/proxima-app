// ============================================================
// Le style calme dans l'application (29/12/2026) : les recettes.
//
// Couleurs et tailles : app/calme.css, qui les limite aux écrans dont la
// racine porte `data-calme`. Pour l'instant, « Aujourd'hui » seulement.
//
// Règles :
//   - une page grise très claire, des cartes blanches au filet fin ;
//   - un seul bouton bleu plein par écran, les autres sont blancs ;
//   - ambre = à faire ou en retard, vert = validé ou payé, rien d'autre ;
//   - texte 16-17 px, titre 34, section 26 ; graisse 600-700 ;
//   - cibles de 48 px au moins.
// ============================================================

export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lien focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
const FOCUS_DEDANS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lien";

/** Une carte : blanche, un filet, une ombre à peine visible. */
export const CARTE = "rounded-xl border border-gris-clair bg-surface [box-shadow:var(--ombre-carte)]";
/** La même avec sa marge intérieure. */
export const CARTE_PLEINE = `${CARTE} p-5 sm:p-6`;
/** Des lignes dans une carte, séparées d'un filet. */
export const GROUPE = `${CARTE} divide-y divide-gris-clair overflow-hidden`;
/** La partie d'une ligne ou d'une carte qui s'ouvre. */
export const OUVRE = `active:bg-paper sm:hover:bg-paper motion-safe:transition-colors ${FOCUS_DEDANS}`;

const BOUTON = `inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] text-base font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`;
/** L'action de l'écran : une seule. */
export const BOUTON_PLEIN = `${BOUTON} bg-action px-6 text-sur-action active:brightness-90 sm:hover:brightness-90`;
/** Les autres gestes : blanc, un filet, le mot en bleu. */
export const BOUTON_CLAIR = `${BOUTON} border border-gris-clair bg-surface px-4 text-lien active:bg-paper sm:hover:bg-paper`;
/** Un geste écrit : « Voir tous », « Annuler ». */
export const BOUTON_TEXTE = `${BOUTON} px-3 text-lien active:bg-gris-clair/50 sm:hover:bg-gris-clair/50`;
/** Une icône seule, 48 × 48 : toujours un aria-label. */
export const BOUTON_ICONE = `grid h-12 w-12 shrink-0 place-items-center rounded-[10px] text-steel active:bg-gris-clair/60 sm:hover:bg-gris-clair/60 sm:hover:text-ink motion-safe:transition-colors ${FOCUS_DEDANS}`;

export const TITRE_ECRAN = "break-words text-[2.125rem] font-bold leading-[1.15] tracking-[-0.02em] text-ink [text-wrap:balance]";
export const TITRE_SECTION = "text-[1.625rem] font-semibold leading-tight tracking-[-0.015em] text-ink";
/** Le chiffre ou le nom qui compte dans une carte. */
export const TITRE_CARTE = "break-words text-[1.625rem] font-semibold leading-tight tracking-[-0.015em] text-ink";
/** Le petit mot au-dessus : « Maintenant », « On vous doit ». */
export const LIBELLE = "text-base font-medium text-steel";
export const TEXTE = "text-base text-ink";
export const SECONDAIRE = "text-sm text-steel";

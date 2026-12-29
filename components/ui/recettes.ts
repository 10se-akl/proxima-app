// ============================================================
// « Le fil » dans l'application (29/12/2026) — les recettes.
//
// Une décision de style se prend ICI, une fois, jamais dans un écran. Les
// écrans composent avec ces chaînes de classes (Tailwind, jetons de
// app/globals.css). Voir docs/design-app.md pour le pourquoi.
//
// Règles :
//   - la page est blanche ; ce qui compte est un PANNEAU de couleur, à un
//     coin pointu (en bas à gauche : le client ou Compyo ; en bas à droite :
//     vous). Pas d'ombre, pas de carte blanche posée sur un fond gris ;
//   - gris = le client, jaune = préparé par Compyo, vert = vous envoyez,
//     noir = maintenant et la navigation, rouge = en retard ;
//   - un seul bouton vert plein par écran ; le secondaire est cerclé ;
//   - titres et chiffres en Gabarito, très gros ; rien sous 15 px ;
//   - cibles ≥ 48 px ; pas de flou, pas de dégradé ;
//   - `dark:` seulement en dernier recours (les jetons changent déjà) ;
//   - les classes « r-… » ne font rien ici : elles servent au style calme
//     (app/calme.css) à apaiser ce qui s'ouvre par-dessus « Aujourd'hui ».
// ============================================================

/** L'anneau de focus clavier, partout. */
export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper";

// ---- Panneaux --------------------------------------------------------------

const FORME_PANNEAU = "rounded-[28px] p-5 sm:rounded-[36px] sm:p-7";
/** Ça vient du client. */
export const PANNEAU_CLIENT = `sur-client ${FORME_PANNEAU} !rounded-bl-[8px] bg-client text-ink`;
/** Compyo l'a préparé : à relire. */
export const PANNEAU_PRET = `sur-pret ${FORME_PANNEAU} !rounded-bl-[8px] bg-pret text-ink`;
/** C'est à vous d'envoyer, ou c'est parti. */
export const PANNEAU_VOUS = `sur-vous ${FORME_PANNEAU} !rounded-br-[8px] bg-envoi text-white`;
/** Maintenant. */
export const PANNEAU_NUIT = `sur-nuit ${FORME_PANNEAU} !rounded-bl-[8px] bg-nuit text-white`;
/** Vos notes, vos chiffres : du papier cerclé. */
export const PANNEAU_NOTE = `${FORME_PANNEAU} !rounded-br-[8px] bg-paper text-ink ring-[2.5px] ring-inset ring-ink`;

// ---- Surfaces --------------------------------------------------------------

/** Un panneau neutre (sans marge intérieure). */
export const CARTE = "rounded-[28px] bg-surface";
/** Un panneau neutre avec sa marge intérieure standard. */
export const CARTE_PLEINE = "rounded-[28px] bg-surface p-5 sm:p-6";
/** Une liste groupée : des lignes empilées, séparées d'un vide franc. */
export const GROUPE = "r-carte overflow-hidden rounded-[28px] bg-surface divide-y-[3px] divide-paper";
/** Une zone en creux (encart, rappel, état vide discret). */
export const CREUX = "rounded-[24px] bg-paper-warm";
/** Une bulle dans une liste de bulles (Aujourd'hui, Projets). */
export const BULLE = "bulle rounded-[26px]";

// ---- Boutons ---------------------------------------------------------------

// Le bouton du site : une bulle au coin pointu, en Gabarito.
const BASE =
  "r-bouton inline-flex items-center justify-center gap-2 font-display font-bold leading-tight motion-safe:transition-[border-radius,background-color,filter] motion-safe:duration-150 disabled:cursor-not-allowed disabled:opacity-60";
const COMPACT = `${BASE} min-h-[3.25rem] rounded-[26px] px-5 text-[18px]`;
const LARGE = `${BASE} min-h-16 w-full rounded-[32px] px-6 text-[21px]`;
const PLEIN = "!rounded-br-[8px] bg-action text-sur-action active:!rounded-br-[26px] active:brightness-90 sm:hover:!rounded-br-[26px]";
const EN_CREUX = "r-cercle bg-transparent text-ink ring-[2.5px] ring-inset ring-ink active:bg-ink/15 sm:hover:bg-ink sm:hover:text-paper";
const EN_SURFACE = EN_CREUX;

/** L'action principale de l'écran (un seul par écran), en vert. */
export const BOUTON_PLEIN = `${COMPACT} ${PLEIN} ${FOCUS}`;
/** L'action principale en bas d'écran ou de feuille : pleine largeur, 64 px. */
export const BOUTON_PLEIN_LARGE = `${LARGE} ${PLEIN} ${FOCUS}`;
/** Une action secondaire : cerclée. */
export const BOUTON_CREUX = `${COMPACT} ${EN_CREUX} ${FOCUS}`;
/** Le secondaire pleine largeur. */
export const BOUTON_CREUX_LARGE = `${LARGE} ${EN_CREUX} ${FOCUS}`;
/** Le secondaire posé sur un panneau : le même, cerclé. */
export const BOUTON_CREUX_SURFACE = `${COMPACT} ${EN_SURFACE} ${FOCUS}`;
/** Une action destructrice ou d'alerte (jamais pleine). */
export const BOUTON_ALERTE = `${COMPACT} bg-transparent text-signal-fonce ring-[2.5px] ring-inset ring-signal-fonce active:bg-signal-fond ${FOCUS}`;
/** Une action tertiaire en toutes lettres (« Voir les 8 », « Annuler »). */
const BASE_TEXTE = `r-texte inline-flex min-h-12 items-center gap-1 rounded-full px-3 font-display font-bold underline decoration-2 underline-offset-[5px] active:bg-ink/10 sm:hover:bg-ink/[0.08] motion-safe:transition-colors ${FOCUS}`;
export const BOUTON_TEXTE = `${BASE_TEXTE} text-[18px] text-ink`;
/** La même, plus discrète : « Ignorer », « Retirer le lot ». */
export const BOUTON_TEXTE_DISCRET = `${BASE_TEXTE} text-[17px] text-steel`;
const BASE_ICONE = `grid h-12 w-12 shrink-0 place-items-center rounded-full active:bg-ink/15 sm:hover:bg-ink/10 motion-safe:transition-colors ${FOCUS}`;
/** Un bouton icône seul (48 × 48) : toujours un aria-label. */
export const BOUTON_ICONE = `${BASE_ICONE} text-ink`;
/** Le même en steel (fermer, supprimer une ligne, astuce). */
export const BOUTON_ICONE_DISCRET = `${BASE_ICONE} text-steel`;
const BASE_TUILE = "flex min-h-[5.25rem] flex-col items-center justify-center gap-1.5 rounded-[26px] px-2 font-display text-[18px] font-bold leading-none motion-safe:transition-colors";
/** Une tuile d'action (Appeler, Photo, Dicter…) : icône au-dessus, mot dessous. */
export const TUILE_ACTION = `${BASE_TUILE} bg-surface text-ink active:bg-ink/15 sm:hover:bg-ink/10 ${FOCUS}`;
/** La même tuile quand elle est l'action principale de l'écran : noire. */
export const TUILE_ACTION_PLEINE = `${BASE_TUILE} bg-ink text-paper active:opacity-85 ${FOCUS}`;

/** Une pastille de filtre (« Tous », « À traiter ») : l'actif à l'encre. */
export const puce = (actif: boolean) =>
  `inline-flex min-h-12 shrink-0 items-center rounded-full px-5 font-display text-[18px] font-bold motion-safe:transition-colors ${FOCUS} ${
    actif ? "bg-ink text-paper" : "bg-paper-warm text-ink sm:hover:bg-ink/20"
  }`;

// ---- Champs ----------------------------------------------------------------

// 25/10 (audit) — le contour d'un champ passe de gris-clair (1,3:1, on ne
// voyait pas où taper) au jeton `contour` (3,5:1, WCAG 1.4.11).
const BASE_CHAMP =
  "min-h-[3.5rem] rounded-[20px] bg-paper text-[18px] text-ink placeholder:text-steel ring-2 ring-inset ring-contour focus:outline-none focus:ring-[3.5px] focus:ring-ink disabled:opacity-60";
/** Un champ texte, une zone de texte, une liste déroulante. */
export const CHAMP = `w-full ${BASE_CHAMP} px-4`;
/** Un champ serré (colonnes de chiffres d'un devis) : 12 px de marge. */
export const CHAMP_COMPACT = `w-full ${BASE_CHAMP} px-3 tabular-nums`;
/** Le même, à la largeur de son contenu (liste du lot d'une ligne). */
export const CHAMP_COMPACT_AUTO = `w-auto ${BASE_CHAMP} px-3`;
/** Une liste déroulante : l'apparence maison (chevron en steel), le
 *  comportement natif (clavier, lecteur d'écran, roue du téléphone). */
export const SELECT = `w-full ${BASE_CHAMP} appearance-none bg-no-repeat pl-4 pr-10 [background-position:right_0.875rem_center] [background-size:16px] [background-image:var(--chevron-select)]`;
/** Une case à cocher maison (28 px, coins 9) : contour lisible, encre et
 *  coche claire une fois cochée. Reste un <input type="checkbox"> natif. */
export const CASE =
  "h-7 w-7 shrink-0 cursor-pointer appearance-none rounded-[9px] bg-paper bg-center bg-no-repeat [background-size:20px] ring-2 ring-inset ring-contour checked:bg-action checked:ring-action checked:[background-image:var(--coche)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-60";

/** Sur ordinateur, toutes les pages partent du même bord, contre la barre
 *  noire, et prennent la largeur (29/12). À ajouter au conteneur racine. */
export const CADRE_PAGE = "mx-0 lg:px-6 xl:px-8";
/** Le libellé d'un champ (au-dessus). */
export const LIBELLE = "mb-2 block font-display text-[19px] font-bold text-ink";
/** L'aide sous un champ. */
export const AIDE = "mt-2 block text-base text-steel";
/** Le message d'erreur sous un champ. */
export const ERREUR = "mt-2 block text-base font-bold text-signal-fonce";

// ---- Textes ----------------------------------------------------------------

/** Le titre d'un écran (h1). */
export const TITRE_ECRAN = "font-display text-[clamp(2.75rem,12.5vw,5.25rem)] font-extrabold leading-[0.9] tracking-[-0.04em] text-ink [text-wrap:balance]";
/** Le titre d'un bloc ou d'une section (h2), aligné sur les cartes. */
export const TITRE_SECTION = "font-display text-[28px] font-extrabold leading-none tracking-[-0.03em] text-ink sm:text-[34px]";
/** Le titre dans une carte ou une feuille. */
export const TITRE_CARTE = "font-display text-[24px] font-extrabold leading-[1.05] text-ink";
/** Le petit compteur gris après un titre. */
export const COMPTEUR = "font-display text-[0.62em] font-bold tabular-nums text-steel";
/** Un texte secondaire (détail, date, lieu). */
export const SECONDAIRE = "text-[17px] leading-snug text-steel";
/** Un montant. */
export const MONTANT = "font-display font-extrabold tabular-nums text-ink";

// ---- États -----------------------------------------------------------------

/** La tuile d'icône neutre devant une ligne (48 × 48). */
export const TUILE_ICONE = "r-icone grid h-12 w-12 shrink-0 place-items-center rounded-full bg-ink text-paper";

export type Ton = "neutre" | "succes" | "attention" | "info" | "urgent" | "facture";

/** Une étiquette d'état (teinte opaque, ≥ 5,9:1). */
export const ETIQUETTE: Record<Ton, string> = {
  neutre: "bg-paper-warm text-steel",
  succes: "bg-succes-fond text-succes",
  attention: "bg-alerte-fond text-alerte-orange",
  info: "bg-bleu-fond text-bleu",
  urgent: "bg-signal-fond text-signal-fonce",
  facture: "bg-violet-fond text-violet",
};
/** La forme d'une étiquette (à combiner avec ETIQUETTE[ton]). */
export const FORME_ETIQUETTE = "inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1 font-display text-[16px] font-bold leading-none";

/** Un montant en euros, sans coupure (« 4 820 € » ne se coupe jamais). */
export function euros(n: number, centimes = false): string {
  return n
    .toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: centimes ? 2 : 0, maximumFractionDigits: centimes ? 2 : 0 })
    // L'espace fine des milliers (U+202F) se voit à peine en petit : une
    // espace insécable normale, plus lisible (« 1 579 € »), jamais coupée.
    .replace(/[\s\u202f]/g, "\u00a0");
}

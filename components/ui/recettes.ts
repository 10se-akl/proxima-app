// ============================================================
// Les recettes de l'application (30/12/2026) : « calme, propre et
// professionnel, comme un bon logiciel, pas une affiche » (Axel).
//
// Une décision de style se prend ICI, une fois, jamais dans un écran. Les
// écrans composent avec ces chaînes de classes (Tailwind, couleurs de
// app/globals.css). Le pourquoi : docs/design-app.md.
//
// Règles :
//   - une page grise très claire, des cartes blanches au filet fin ;
//   - un seul bouton bleu plein par écran, les autres sont blancs ;
//   - ambre = à faire ou en retard, vert = validé ou payé, rien d'autre ;
//   - texte 16-17 px, titre 34, section 26 ; graisse 600-700 ;
//   - cibles de 48 px au moins ; pas de flou, pas de dégradé, pas de
//     capitales ; `dark:` jamais (les couleurs changent déjà).
// ============================================================

/** L'anneau de focus clavier, partout. */
export const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lien focus-visible:ring-offset-2 focus-visible:ring-offset-paper";
/** Le même, dans une carte qui coupe ce qui dépasse. */
export const FOCUS_DEDANS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lien";

// ---- Cadre -----------------------------------------------------------------

/** Le cadre d'un écran : les mêmes marges partout. */
export const PAGE = "mx-auto w-full max-w-[72rem] px-4 pb-16 pt-2 sm:px-8 sm:pt-6";
/** Un écran qui se lit ou se remplit (formulaire, réglages) : même bord
 *  gauche, colonnes plus étroites. */
export const PAGE_ETROITE = `${PAGE} [&>*]:max-w-[46rem]`;

// ---- Cartes ----------------------------------------------------------------

/** Une carte : blanche, un filet, une ombre à peine visible. */
export const CARTE = "rounded-xl border border-gris-clair bg-surface shadow-carte";
/** La même avec sa marge intérieure. */
export const CARTE_PLEINE = `${CARTE} p-5 sm:p-6`;
/** Une ligne de GROUPE : le texte à gauche, le geste à droite. */
export const LIGNE = "flex min-h-[4.25rem] items-center gap-4 px-4 py-3 sm:px-5";
/** Des lignes dans une carte, séparées d'un filet. */
export const GROUPE = `${CARTE} divide-y divide-gris-clair overflow-hidden`;
/** Une zone en creux dans une carte (encart, rappel, état vide discret). */
export const CREUX = "rounded-[10px] border border-gris-clair bg-paper";
/** La partie d'une ligne ou d'une carte qui s'ouvre. */
export const OUVRE = `active:bg-paper sm:hover:bg-paper motion-safe:transition-colors ${FOCUS_DEDANS}`;

// ---- Boutons ---------------------------------------------------------------

const BASE = `inline-flex min-h-12 items-center justify-center gap-2 rounded-[10px] text-base font-semibold motion-safe:transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS}`;
const PLEIN = "bg-action text-sur-action active:brightness-90 sm:hover:brightness-90";
const CLAIR = "border border-gris-clair bg-surface text-lien active:bg-paper sm:hover:bg-paper";

/** L'action de l'écran : une seule. */
export const BOUTON_PLEIN = `${BASE} ${PLEIN} px-6`;
/** La même en bas d'écran ou de feuille : pleine largeur. */
export const BOUTON_PLEIN_LARGE = `${BASE} ${PLEIN} w-full px-6`;
/** Les autres gestes : blanc, un filet, le mot en bleu. */
export const BOUTON_CLAIR = `${BASE} ${CLAIR} px-4`;
export const BOUTON_CLAIR_LARGE = `${BASE} ${CLAIR} w-full px-4`;
/** Une action qui efface : le même bouton blanc, le mot en ambre. */
export const BOUTON_ALERTE = `${BASE} border border-gris-clair bg-surface px-4 text-signal-fonce active:bg-paper sm:hover:bg-paper`;
/** Un geste écrit : « Voir tous », « Annuler ». */
export const BOUTON_TEXTE = `${BASE} px-3 text-lien active:bg-gris-clair/50 sm:hover:bg-gris-clair/50`;
/** Le même, plus discret : « Ignorer », « Retirer le lot ». */
export const BOUTON_TEXTE_DISCRET = `${BASE} px-3 !font-medium text-steel active:bg-gris-clair/50 sm:hover:bg-gris-clair/50`;
const BASE_ICONE = `grid h-12 w-12 shrink-0 place-items-center rounded-[10px] active:bg-gris-clair/60 sm:hover:bg-gris-clair/60 sm:hover:text-ink motion-safe:transition-colors ${FOCUS_DEDANS}`;
/** Une icône seule, 48 × 48 : toujours un aria-label. */
export const BOUTON_ICONE = `${BASE_ICONE} text-steel`;
/** Une tuile d'action (Appeler, Photo, Dicter…) : icône au-dessus, mot dessous. */
export const TUILE_ACTION = `flex min-h-[4.5rem] flex-col items-center justify-center gap-1.5 px-2 text-sm font-medium text-ink ${CARTE} ${OUVRE}`;

/** Une pastille de filtre (« Tous », « À traiter ») : l'actif cerclé de bleu. */
export const puce = (actif: boolean) =>
  `inline-flex min-h-12 shrink-0 items-center rounded-[10px] border px-4 text-sm font-medium motion-safe:transition-colors ${FOCUS} ${
    actif ? "border-lien bg-surface text-lien" : "border-gris-clair bg-surface text-steel sm:hover:text-ink"
  }`;

// ---- Champs ----------------------------------------------------------------

const BASE_CHAMP =
  "min-h-12 rounded-[10px] border border-contour bg-surface text-base text-ink placeholder:text-steel focus:border-lien focus:outline-none focus:ring-1 focus:ring-lien disabled:opacity-60";
/** Un champ texte, une zone de texte, une liste déroulante. */
export const CHAMP = `w-full ${BASE_CHAMP} px-3.5`;
/** Un champ serré (colonnes de chiffres d'un devis). */
export const CHAMP_COMPACT = `w-full ${BASE_CHAMP} px-3 tabular-nums`;
/** Le même, à la largeur de son contenu (liste du lot d'une ligne). */
export const CHAMP_COMPACT_AUTO = `w-auto ${BASE_CHAMP} px-3`;
/** Une liste déroulante : l'apparence maison (chevron en gris), le
 *  comportement natif (clavier, lecteur d'écran, roue du téléphone). */
export const SELECT = `w-full ${BASE_CHAMP} appearance-none bg-no-repeat pl-3.5 pr-10 [background-position:right_0.875rem_center] [background-size:16px] [background-image:var(--chevron-select)]`;
/** Une case à cocher maison. Reste un <input type="checkbox"> natif. */
export const CASE =
  "h-6 w-6 shrink-0 cursor-pointer appearance-none rounded-md border border-contour bg-surface bg-center bg-no-repeat [background-size:18px] checked:border-action checked:bg-action checked:[background-image:var(--coche)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lien focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:opacity-60";

/** Le nom d'un champ (au-dessus). */
export const LIBELLE = "mb-1.5 block text-sm font-medium text-ink";
/** L'aide sous un champ. */
export const AIDE = "mt-1.5 block text-sm text-steel";
/** Le message d'erreur sous un champ. */
export const ERREUR = "mt-1.5 block text-sm font-medium text-signal-fonce";

// ---- Textes ----------------------------------------------------------------

/** Le titre d'un écran (h1). */
export const TITRE_ECRAN = "break-words text-titre font-bold text-ink [text-wrap:balance]";
/** Le titre d'une section (h2), et le chiffre ou le nom qui compte dans une carte. */
export const TITRE_SECTION = "break-words text-section font-semibold text-ink";
/** Le titre d'une carte parmi d'autres, d'un groupe dans une feuille. */
export const TITRE_CARTE = "break-words text-carte font-semibold text-ink";
/** Le petit mot au-dessus : « Maintenant », « On vous doit ». */
export const SURTITRE = "text-base font-medium text-steel";
/** Le petit compteur après un titre. */
export const COMPTEUR = "font-medium tabular-nums text-steel";
/** Un texte secondaire (détail, date, lieu). */
export const SECONDAIRE = "text-sm text-steel";
/** Un montant. */
export const MONTANT = "font-semibold tabular-nums text-ink";

// ---- États -----------------------------------------------------------------

/** L'icône neutre devant une ligne (40 × 40). */
export const TUILE_ICONE = "grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-paper text-steel";

export type Ton = "neutre" | "succes" | "attention" | "info" | "urgent" | "facture";

/** Un état : un mot, un point de couleur seulement s'il dit quelque chose
 *  (ambre : à faire, en retard ; vert : validé, payé). */
const POINT = "before:h-2 before:w-2 before:shrink-0 before:rounded-full before:bg-current before:content-['']";
export const ETIQUETTE: Record<Ton, string> = {
  neutre: "text-steel",
  succes: `text-succes ${POINT}`,
  attention: `text-alerte-orange ${POINT}`,
  info: "text-steel",
  urgent: `text-signal-fonce ${POINT}`,
  facture: "text-steel",
};
/** La forme d'une étiquette (à combiner avec ETIQUETTE[ton]). */
export const FORME_ETIQUETTE = "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium";

/** Un montant en euros, sans coupure (« 4 820 € » ne se coupe jamais). */
export function euros(n: number, centimes = false): string {
  return n
    .toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: centimes ? 2 : 0, maximumFractionDigits: centimes ? 2 : 0 })
    // L'espace fine des milliers (U+202F) se voit à peine en petit : une
    // espace insécable normale, plus lisible (« 1 579 € »), jamais coupée.
    .replace(/[\s\u202f]/g, "\u00a0");
}

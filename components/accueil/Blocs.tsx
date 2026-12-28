import Link from "next/link";
import type { ReactNode } from "react";
import { BOUTON_TEXTE, BULLE, COMPTEUR, TITRE_SECTION } from "@/components/ui/recettes";

// ============================================================
// Les briques de l'accueil (26/09 — « moins mais mieux », lot B).
//
// Un bloc = un titre de deux ou trois mots et un nombre. Pas de
// sous-titre qui explique : si le titre ne suffit pas, c'est le bloc qui
// est mal pensé. Au-delà de cinq lignes, les cinq premières et un lien.
//
// Refonte (03/10) — mêmes briques pour la page Argent, et les règles 1, 3,
// 4, 7 et 15 de docs/langage-interface.md : la ligne fait 64 px, son
// détail est en `steel` (plus d'opacité sur du texte), et l'appui se voit
// sous le doigt (la couleur fonce), pas seulement au survol de la souris.
// ============================================================

export const LIGNES_MAX = 5;

/** Le titre d'un bloc et son nombre (Atelier, 22/10 : sans pastille ni
 *  icône, le titre seul ; `icone` reste accepté pour ne rien casser). */
export function TitreBloc({ titre, nombre }: { titre: string; nombre: number; icone?: ReactNode }) {
  return (
    // 25/10 — les recettes communes : le même titre et le même compteur
    // que « À faire » (le compteur était en 14 px ici, en 15 ailleurs).
    <h2 className={`flex items-baseline gap-2 px-3 ${TITRE_SECTION}`}>
      {titre}
      <span className={COMPTEUR}>{nombre}</span>
    </h2>
  );
}

/** 29/12 (« Le fil ») : plus de carte autour d'un bloc. Un titre d'affiche,
 *  puis des bulles posées sur la page blanche, chacune à la couleur de ce
 *  qu'elle dit. Accueil et Argent la partagent. */
export const CLASSE_CARTE_BLOC = "mt-10";
export const CLASSE_GROUPE = "mt-4 flex flex-col gap-2";

/** La couleur d'une bulle dit de qui c'est le tour :
 *  client = il a écrit, à vous ; pret = Compyo l'a préparé, à relire ;
 *  vous = c'est parti ; nuit = le chantier tourne ; note = vos notes. */
export type Ton = "neutre" | "client" | "pret" | "vous" | "nuit" | "note";
export const TON_BULLE: Record<Ton, string> = {
  neutre: "rounded-bl-[8px] bg-surface text-ink",
  client: "sur-client rounded-bl-[8px] bg-client text-ink",
  pret: "sur-pret rounded-bl-[8px] bg-pret text-ink",
  vous: "sur-vous rounded-br-[8px] bg-envoi text-white",
  nuit: "sur-nuit rounded-bl-[8px] bg-nuit text-white",
  note: "rounded-br-[8px] bg-paper text-ink ring-[2.5px] ring-inset ring-ink",
};

/** « Voir les N », « Tous les devis »… : un bouton texte (règle 6).
 *  25/10 — la recette commune : encre, sans soulignement (on ne souligne
 *  que dans un texte courant). */
export const CLASSE_BOUTON_TEXTE = BOUTON_TEXTE;

export function BlocAccueil({
  titre,
  nombre,
  lienTous,
  icone,
  children,
}: {
  titre: string;
  nombre: number;
  icone?: ReactNode;
  /** Au-delà de cinq lignes : où voir le reste. */
  lienTous?: string;
  children: ReactNode;
}) {
  return (
    <section className={CLASSE_CARTE_BLOC} aria-label={titre}>
      <TitreBloc titre={titre} nombre={nombre} icone={icone} />
      <div className={CLASSE_GROUPE}>{children}</div>
      {lienTous && nombre > LIGNES_MAX && (
        <Link href={lienTous} className={`mt-2 ${CLASSE_BOUTON_TEXTE}`}>
          Voir les {nombre}
        </Link>
      )}
    </section>
  );
}

/** Une ligne : une bulle. L'heure à gauche s'il y en a une, qui, quoi, et
 *  le geste à droite. Toute la bulle ouvre l'élément. */
export function LigneAccueil({
  href,
  repere,
  repereAccent = false,
  ton = "neutre",
  principal,
  secondaire,
  alerte,
  fin,
}: {
  href: string;
  repere?: string;
  repereAccent?: boolean;
  ton?: Ton;
  principal: string;
  secondaire?: string;
  /** « Pas enregistré » : remplace le détail, en texte d'alerte (règle 13). */
  alerte?: string;
  /** Un bouton à droite (Relancer, coche…), hors du lien. */
  fin?: ReactNode;
}) {
  return (
    <div className={`${BULLE} flex min-h-[5rem] items-center ${TON_BULLE[ton]}`}>
      <Link
        href={href}
        className="flex min-w-0 flex-1 items-center gap-4 self-stretch rounded-[26px] py-3.5 pl-5 pr-3 active:bg-ink/10 sm:hover:bg-ink/[0.06] motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ink"
      >
        {repere && (
          <span
            className={`min-w-[4.25rem] shrink-0 whitespace-nowrap font-display text-[24px] font-extrabold leading-none tracking-[-0.04em] tabular-nums ${
              repereAccent ? "text-signal-fonce" : "text-ink"
            }`}
          >
            {repere}
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 block break-words font-display text-[21px] font-bold leading-[1.1] text-ink">{principal}</span>
          {alerte ? (
            <span className="mt-1 line-clamp-2 block break-words text-base font-bold text-signal-fonce">{alerte}</span>
          ) : (
            // 23/10 — sur deux lignes plutôt que coupé ; 25/10 — la fin courte
            // (« · 3 sem. ») ne se coupe jamais.
            secondaire && (
              <span className="mt-1 line-clamp-2 block text-[16px] leading-snug text-steel">
                {typeof secondaire === "string" ? sansCoupureFinale(secondaire) : secondaire}
              </span>
            )
          )}
        </span>
      </Link>
      {fin && <span className="flex shrink-0 items-center gap-1.5 py-2 pr-3">{fin}</span>}
    </div>
  );
}

const FIN =
  "inline-flex min-h-12 shrink-0 items-center whitespace-nowrap rounded-[24px] px-4 font-display text-[18px] font-bold leading-none motion-safe:transition-[border-radius,background-color] motion-safe:duration-150 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ink";
/** Le geste d'une bulle, en un mot : cerclé. */
export const CLASSE_FIN_TEXTE = `${FIN} text-ink ring-[2.5px] ring-inset ring-ink active:bg-ink/15 sm:hover:bg-ink sm:hover:text-paper`;
/** Le même quand quelque chose est prêt à partir : vert. */
export const CLASSE_FIN_ENVOI = `${FIN} rounded-br-[7px] bg-action text-sur-action active:rounded-br-[24px] sm:hover:rounded-br-[24px]`;

/** 23/10 — le geste est une page : « Facturer », « Planifier », « Relire »… */
export function FinLien({ href, libelle, envoi = false }: { href: string; libelle: string; envoi?: boolean }) {
  return (
    <Link href={href} className={envoi ? CLASSE_FIN_ENVOI : CLASSE_FIN_TEXTE}>
      {libelle}
    </Link>
  );
}

/** « Relancer » : le message prêt s'ouvre sur la fiche. */
export function FinRelancer({ href }: { href: string }) {
  return (
    <Link href={href} className={CLASSE_FIN_ENVOI}>
      Relancer
    </Link>
  );
}

/** « Sans réponse · 3 sem. » : le dernier morceau après « · », s'il est
 *  court, reste d'un seul tenant avec son point (espaces insécables). */
function sansCoupureFinale(texte: string): string {
  const i = texte.lastIndexOf(" · ");
  if (i < 0) return texte;
  const fin = texte.slice(i + 3);
  if (fin.length > 16) return texte;
  return `${texte.slice(0, i)} · ${fin.replace(/ /g, " ")}`;
}

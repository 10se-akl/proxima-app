import Link from "next/link";
import type { ReactNode } from "react";
import { BOUTON_CLAIR, BOUTON_TEXTE, GROUPE, MONTANT, OUVRE, TITRE_SECTION } from "@/components/ui/recettes";

// ============================================================
// Les briques des listes, sur « Aujourd'hui » et sur Argent : un bloc = un
// titre, un nombre, et une carte blanche dont les lignes sont séparées d'un
// filet.
// ============================================================

/** Trois lignes, puis « Voir les N » : moins de choses à la fois. Une
 *  quatrième seule s'affiche : la cacher coûterait autant de place. */
export const aCouper = (n: number) => n > 4;
export const LIGNES_MAX = 3;
export const CLASSE_BLOC = "mt-12";
export const CLASSE_LIGNES = `mt-4 ${GROUPE}`;

export function Titre({ titre, nombre, children }: { titre: string; nombre?: number; children?: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-3">
      <h2 className={TITRE_SECTION}>
        {titre}
        {nombre !== undefined && <span className="ml-2 text-base font-medium tabular-nums text-steel">{nombre}</span>}
      </h2>
      {children}
    </div>
  );
}

/** Une ligne : l'heure s'il y en a une, qui, quoi, et le geste à droite.
 *  Toute la ligne ouvre l'élément. `dessous` : deux gestes, posés sous le
 *  texte au téléphone pour lui laisser sa largeur. */
export function Ligne({
  href,
  repere,
  principal,
  secondaire,
  aFaire,
  alerte,
  montant,
  fin,
  dessous = false,
}: {
  href: string;
  repere?: string;
  principal: string;
  secondaire?: string;
  /** Ce qui attend depuis trop longtemps, en ambre : « 6 j ». */
  aFaire?: string;
  /** « Pas enregistré » : remplace le détail. */
  alerte?: string;
  /** Ce qu'il y a à encaisser, à droite de la ligne. */
  montant?: string;
  fin?: ReactNode;
  dessous?: boolean;
}) {
  return (
    <div className={`flex ${dessous ? "flex-col sm:flex-row sm:items-center" : "items-center"}`}>
      <Link href={href} className={`flex min-h-[4.75rem] min-w-0 flex-1 items-center gap-4 self-stretch py-4 pl-4 sm:pl-5 ${fin ? "pr-3" : "pr-4 sm:pr-5"} ${OUVRE}`}>
        {repere && <span className="w-[4rem] shrink-0 whitespace-nowrap text-base font-semibold tabular-nums text-ink">{repere}</span>}
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 block break-words text-base font-semibold text-ink">{principal}</span>
          {alerte ? (
            <span className="mt-0.5 block text-sm font-semibold text-alerte-orange">{alerte}</span>
          ) : (
            (secondaire || aFaire) && (
              <span className="mt-0.5 line-clamp-2 block text-sm text-steel">
                {secondaire}
                {aFaire && (
                  <>
                    {secondaire && " · "}
                    <span className="whitespace-nowrap font-medium text-alerte-orange">{aFaire}</span>
                  </>
                )}
              </span>
            )
          )}
        </span>
        {montant && <span className={`shrink-0 ${MONTANT}`}>{montant}</span>}
      </Link>
      {fin && <span className={`flex shrink-0 items-center gap-2 pr-3 sm:py-3 sm:pr-4 ${dessous ? "px-4 pb-4 sm:pl-0" : ""}`}>{fin}</span>}
    </div>
  );
}

/** Le geste d'une ligne quand c'est une page : « Relancer », « Envoyer »… */
export function FinLien({ href, libelle }: { href: string; libelle: string }) {
  return (
    <Link href={href} className={BOUTON_CLAIR}>
      {libelle}
    </Link>
  );
}

/** « Voir les 8 », sous la carte. */
export function VoirTout({ nombre, href, surClic }: { nombre: number; href?: string; surClic?: () => void }) {
  const classe = `-ml-3 mt-2 ${BOUTON_TEXTE}`;
  return href ? (
    <Link href={href} className={classe}>
      Voir les {nombre}
    </Link>
  ) : (
    <button type="button" onClick={surClic} aria-expanded={false} className={classe}>
      Voir les {nombre}
    </button>
  );
}

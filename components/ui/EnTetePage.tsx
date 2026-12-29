import type { ReactNode } from "react";
import { BOUTON_CLAIR, BOUTON_PLEIN, CHAMP, PAGE, PAGE_ETROITE, SECONDAIRE, TITRE_ECRAN, puce } from "@/components/ui/recettes";

// ============================================================
// L'en-tête des pages (refonte visuelle 04/10, maquette d'Axel).
//
// Le titre de l'écran, une phrase, les boutons de la page à droite, et
// dessous ce qui se règle avant de lire la liste (une recherche, une
// semaine).
//
// La grille commune des écrans (marges, largeurs) est dans les recettes ;
// CLASSE_PAGE et ses deux largeurs gardent leur nom ici.
// ============================================================

/** Un écran de lecture ou de réglages (Argent, Paramètres, erreur). */
export const CLASSE_PAGE_ETROITE = PAGE_ETROITE;
/** Un écran de liste ou de chiffres (Projets, Devis, Factures, Bilan, Guide). */
export const CLASSE_PAGE_LARGE = PAGE;

export function EnTetePage({
  titre,
  sousTitre,
  actions,
  children,
  className = "",
}: {
  titre: string;
  sousTitre?: ReactNode;
  /** Les boutons de la page (CLASSE_BOUTON_NUIT…). */
  actions?: ReactNode;
  /** Sous le titre : recherche, filtres, semaine… */
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={className}>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <h1 className={TITRE_ECRAN}>{titre}</h1>
          {sousTitre && <p className={`mt-1 ${SECONDAIRE}`}>{sousTitre}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children && <div className="mt-6">{children}</div>}
    </header>
  );
}

/** Les boutons, le champ et les pastilles de filtre de l'en-tête. */
export const CLASSE_BOUTON_NUIT = BOUTON_PLEIN;
export const CLASSE_BOUTON_NUIT_SECONDAIRE = BOUTON_CLAIR;
export const CLASSE_CHAMP_NUIT = CHAMP;
export const classePuceNuit = puce;

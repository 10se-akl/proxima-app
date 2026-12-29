import type { ReactNode } from "react";
import { CARTE_PLEINE, SECONDAIRE, TITRE_CARTE, TITRE_ECRAN, TITRE_SECTION } from "@/components/ui/recettes";

// ============================================================
// Le cadre des pages d'administration (« Le fil », 29/12/2026) : un titre
// géant, une phrase, puis des panneaux. Réservé à Axel, mais dessiné comme
// le reste de l'application (docs/design-app.md).
// ============================================================

export function PageAdmin({
  titre,
  phrase,
  actions,
  large = false,
  children,
}: {
  titre: string;
  phrase?: ReactNode;
  actions?: ReactNode;
  /** Chiffres et tableaux : toute la largeur. */
  large?: boolean;
  children: ReactNode;
}) {
  return (
    <main className={`w-full px-3 pb-14 pt-6 sm:px-6 xl:px-8 ${large ? "max-w-[88rem]" : "max-w-4xl"}`}>
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 px-1">
        <div className="min-w-0">
          <h1 className={TITRE_ECRAN}>{titre}</h1>
          {phrase && <p className={`mt-3 max-w-2xl ${SECONDAIRE} sm:text-[20px]`}>{phrase}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {children}
    </main>
  );
}

/** Une partie de page : son titre, puis ce qu'elle contient. */
export function Partie({ titre, phrase, children }: { titre: string; phrase?: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className={`px-1 ${TITRE_SECTION}`}>{titre}</h2>
      {phrase && <p className={`mt-2 max-w-2xl px-1 ${SECONDAIRE}`}>{phrase}</p>}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Un panneau neutre titré (un graphique, une liste). */
export function Bloc({ titre, sousTitre, droite, children }: { titre: string; sousTitre?: string; droite?: ReactNode; children: ReactNode }) {
  return (
    <section className={`min-w-0 ${CARTE_PLEINE}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-64">
          <h3 className={`${TITRE_CARTE} first-letter:uppercase`}>{titre}</h3>
          {sousTitre && <p className={`mt-1.5 max-w-3xl ${SECONDAIRE}`}>{sousTitre}</p>}
        </div>
        {droite}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

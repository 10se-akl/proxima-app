import { Skeleton, SqueletteGroupe, SqueletteTitre } from "@/components/ui/Skeleton";
import { CLASSE_PAGE_LARGE } from "@/components/ui/EnTetePage";

// Squelette partagé par les pages "liste" du dashboard (projets, devis,
// factures) — voir components/ui/Skeleton.tsx pour le raisonnement
// d'ensemble.
//
// La forme exacte des listes : le titre, la recherche, les filtres, les lignes.
export function SquelettePageListe({ titre }: { titre: string }) {
  const projets = titre === "Projets";
  return (
    <div className={CLASSE_PAGE_LARGE} aria-busy="true" aria-label={`Chargement : ${titre}`}>
      <SqueletteTitre />
      <Skeleton className="mt-6 h-12 rounded-[10px]" />
      {!projets && (
        <div className="mt-3 flex gap-2 overflow-hidden">
          <Skeleton className="h-12 w-20 shrink-0 rounded-[10px]" />
          <Skeleton className="h-12 w-28 shrink-0 rounded-[10px]" />
          <Skeleton className="h-12 w-28 shrink-0 rounded-[10px]" />
          <Skeleton className="h-12 w-24 shrink-0 rounded-[10px]" />
        </div>
      )}
      <div className="mt-5">
        <SqueletteGroupe lignes={5} vignette={projets ? 56 : 40} />
      </div>
    </div>
  );
}

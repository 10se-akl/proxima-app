import { Skeleton } from "@/components/ui/Skeleton";
import { CARTE_PLEINE, PAGE } from "@/components/ui/recettes";

// Sans ce fichier, c'est le squelette de la LISTE des devis
// (app/dashboard/devis/loading.tsx) qui s'afficherait en ouvrant un devis.
export default function Chargement() {
  return (
    <div className={PAGE} aria-busy="true" aria-label="Chargement">
      <Skeleton className="mb-5 h-5 w-32" />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className={CARTE_PLEINE}>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-3 h-5 w-44" />
            <Skeleton className="mt-4 h-9 w-48 rounded-lg" />
          </div>
          <div className={CARTE_PLEINE}>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-3 h-4 w-64 max-w-full" />
            <Skeleton className="mt-5 h-12 rounded-[10px]" />
          </div>
        </div>
        <div className={`hidden xl:block ${CARTE_PLEINE}`}>
          <Skeleton className="h-[34rem]" />
        </div>
      </div>
    </div>
  );
}

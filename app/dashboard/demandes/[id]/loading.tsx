import { Skeleton } from "@/components/ui/Skeleton";
import { CARTE_PLEINE, PAGE } from "@/components/ui/recettes";

// La forme de la fiche, vidée : le nom du client et ses boutons, puis les
// cartes.
export default function ChargementFiche() {
  return (
    <div className={PAGE} aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-9 w-56 rounded" />
      <Skeleton className="mt-3 h-4 w-40 rounded" />
      <div className="mt-5 flex gap-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-12 w-28 rounded-[10px]" />
        ))}
      </div>
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-2">
        {Array.from({ length: 2 }, (_, i) => (
          <div key={i} className={CARTE_PLEINE}>
            <Skeleton className="h-4 w-24 rounded" />
            <Skeleton className="mt-3 h-6 w-3/4 rounded" />
            <Skeleton className="mt-6 h-12 w-full rounded-[10px]" />
          </div>
        ))}
      </div>
    </div>
  );
}

import { Skeleton } from "@/components/ui/Skeleton";
import { CARTE_PLEINE, GROUPE, LIGNE, PAGE } from "@/components/ui/recettes";

/** « On vous doit », puis une liste. */
export default function ChargementArgent() {
  return (
    <div className={PAGE} aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-9 w-40 rounded-lg" />
      <div className={`mt-6 ${CARTE_PLEINE}`}>
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-3 h-9 w-40 rounded-lg" />
        <Skeleton className="mt-3 h-4 w-48" />
      </div>
      <div className={`mt-12 ${GROUPE}`}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={LIGNE}>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="ml-auto h-4 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

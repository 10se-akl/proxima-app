import { Skeleton } from "@/components/ui/Skeleton";
import { CARTE_PLEINE, PAGE } from "@/components/ui/recettes";

/** Le mois, les quatre chiffres, puis le graphique. */
export default function ChargementBilan() {
  return (
    <div className={PAGE} aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-9 w-32 rounded-lg" />
      <Skeleton className="mt-3 h-4 w-64 max-w-full" />
      <div className={`mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4 ${CARTE_PLEINE}`}>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i}>
            <Skeleton className="h-4 w-20" />
            <Skeleton className="mt-3 h-7 w-24" />
          </div>
        ))}
      </div>
      <div className={`mt-4 ${CARTE_PLEINE}`}>
        <Skeleton className="h-5 w-48" />
        <Skeleton className="mt-5 h-44" />
      </div>
    </div>
  );
}

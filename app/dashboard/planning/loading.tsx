import { Skeleton } from "@/components/ui/Skeleton";
import { CARTE, GROUPE, LIGNE, PAGE } from "@/components/ui/recettes";

/** Le planning, vidé : des jours et leurs lignes au téléphone, sept colonnes
 *  sur ordinateur. */
export default function ChargementPlanning() {
  return (
    <div className={PAGE} aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-9 w-40 rounded-lg" />
      <div className="mt-10 flex flex-col gap-8 lg:hidden">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i}>
            <Skeleton className="h-5 w-32" />
            <div className={`mt-3 ${GROUPE}`}>
              {Array.from({ length: 2 }, (_, j) => (
                <div key={j} className={LIGNE}>
                  <Skeleton className="h-4 w-12" />
                  <Skeleton className="h-4 w-40" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={`mt-10 hidden grid-cols-7 divide-x divide-gris-clair lg:grid ${CARTE}`}>
        {Array.from({ length: 7 }, (_, i) => (
          <div key={i} className="h-[34rem] p-3">
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

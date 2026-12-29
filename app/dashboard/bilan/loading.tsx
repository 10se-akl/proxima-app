import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : le mois en grand, les chiffres, puis le graphique.
export default function ChargementBilan() {
  return (
    <div className="flex flex-col gap-2 px-2 pb-10 pt-1 sm:p-2 sm:pb-14" aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-[15rem] rounded-xl sm:rounded-xl" />
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </div>
  );
}

import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : la forme de la fiche, vidée — le panneau du client
// avec son nom, ses trois boutons, puis le panneau « maintenant ».
export default function ChargementFiche() {
  return (
    <div className="grid gap-2 px-2 pb-28 pt-1 sm:p-2 sm:pb-16 lg:grid-cols-2" aria-busy="true" aria-label="Chargement">
      <div className="flex h-[22rem] flex-col justify-between rounded-xl bg-surface p-5 sm:rounded-xl sm:p-8">
        <div>
          <Skeleton className="h-14 w-4/5 rounded-xl" />
          <Skeleton className="mt-3 h-5 w-1/2 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      </div>
      <Skeleton className="h-[16rem] rounded-xl sm:rounded-xl lg:h-[22rem]" />
    </div>
  );
}

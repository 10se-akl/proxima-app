import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : la forme de la fiche, vidée — le panneau du client
// avec son nom, ses trois boutons, puis le panneau « maintenant ».
export default function ChargementFiche() {
  return (
    <div className="grid gap-2 px-2 pb-28 pt-1 sm:p-2 sm:pb-16 lg:grid-cols-2" aria-busy="true" aria-label="Chargement">
      <div className="flex h-[22rem] flex-col justify-between rounded-[34px] rounded-bl-[8px] bg-surface p-5 sm:rounded-[44px] sm:rounded-bl-[8px] sm:p-8">
        <div>
          <Skeleton className="h-14 w-4/5 rounded-[20px]" />
          <Skeleton className="mt-3 h-5 w-1/2 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-[24px]" />
          ))}
        </div>
      </div>
      <Skeleton className="h-[16rem] rounded-[34px] rounded-bl-[8px] sm:rounded-[44px] sm:rounded-bl-[8px] lg:h-[22rem]" />
    </div>
  );
}

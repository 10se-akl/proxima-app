import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : la vraie forme du planning, vidée — un panneau par
// jour sur téléphone, sept colonnes sur ordinateur.
export default function ChargementPlanning() {
  return (
    <>
      <div className="flex flex-col gap-2 px-2 pb-10 pt-1 lg:hidden" aria-busy="true" aria-label="Chargement">
        <Skeleton className="h-16 rounded-full" />
        <Skeleton className="h-64 rounded-[34px] rounded-bl-[8px]" />
        <Skeleton className="h-40 rounded-[34px] rounded-bl-[8px]" />
        <Skeleton className="h-40 rounded-[34px] rounded-bl-[8px]" />
      </div>
      <div className="hidden p-2 lg:block" aria-busy="true" aria-label="Chargement">
        <Skeleton className="h-24 rounded-[34px]" />
        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-[34rem] rounded-[26px] rounded-bl-[7px]" />
          ))}
        </div>
      </div>
    </>
  );
}

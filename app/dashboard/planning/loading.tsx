import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : la vraie forme du planning, vidée — un panneau par
// jour sur téléphone, sept colonnes sur ordinateur.
export default function ChargementPlanning() {
  return (
    <>
      <div className="flex flex-col gap-2 px-2 pb-10 pt-1 lg:hidden" aria-busy="true" aria-label="Chargement">
        <Skeleton className="h-16 rounded-full" />
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
      <div className="hidden p-2 lg:block" aria-busy="true" aria-label="Chargement">
        <Skeleton className="h-24 rounded-xl" />
        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-[34rem] rounded-xl" />
          ))}
        </div>
      </div>
    </>
  );
}

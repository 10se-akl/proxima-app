import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : « On vous doit » en grand, puis les bulles.
export default function ChargementArgent() {
  return (
    <div className="flex flex-col gap-2 px-2 pb-10 pt-1 sm:p-2 sm:pb-14" aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-[17rem] rounded-[34px] rounded-br-[8px] sm:h-[20rem] sm:rounded-[44px] sm:rounded-br-[8px]" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-[26px] rounded-bl-[7px]" />
      ))}
    </div>
  );
}

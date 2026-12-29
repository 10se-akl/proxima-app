import { Skeleton } from "@/components/ui/Skeleton";

// 29/12 (« Le fil ») : la forme de l'accueil, vidée — le grand panneau du
// moment, puis les bulles de ce qui attend. Même grille que VueAccueil.
export default function ChargementAccueil() {
  return (
    <div className="flex flex-col gap-2 px-2 pb-10 sm:p-2 sm:pb-12" aria-busy="true" aria-label="Chargement">
      <Skeleton className="h-[19rem] rounded-[34px] rounded-bl-[8px] sm:h-[22rem] sm:rounded-[44px] sm:rounded-bl-[8px]" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-[26px] rounded-bl-[7px]" />
      ))}
    </div>
  );
}

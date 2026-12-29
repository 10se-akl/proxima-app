import { Skeleton } from "@/components/ui/Skeleton";

// Sans ce fichier, c'est le squelette de la LISTE des devis
// (app/dashboard/devis/loading.tsx) qui s'afficherait en ouvrant un devis.
// 29/12 (« Le fil ») : le panneau du montant, le corps, et sur grand écran
// le document.
export default function Chargement() {
  return (
    <div className="grid gap-2 px-2 pb-10 pt-1 sm:p-2 xl:grid-cols-2" aria-busy="true" aria-label="Chargement">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-[18rem] rounded-xl sm:rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-28 rounded-xl" />
      </div>
      <Skeleton className="hidden min-h-[38rem] rounded-xl xl:block" />
    </div>
  );
}

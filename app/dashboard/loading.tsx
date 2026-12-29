"use client";

import { usePathname } from "next/navigation";
import { Skeleton, SquelettePage } from "@/components/ui/Skeleton";
import { CARTE, GROUPE, PAGE } from "@/components/ui/recettes";

// La forme de l'accueil, vidée. Ce squelette sert aussi aux écrans qui n'ont
// pas le leur (le guide, les notes, les paramètres…) : un titre, puis des
// lignes.
export default function ChargementAccueil() {
  return usePathname() === "/dashboard" ? <AccueilVide /> : <SquelettePage />;
}

/** « Aujourd'hui » : le titre, la carte du geste principal, puis une liste.
 *  Même grille que VueAccueil. */
function AccueilVide() {
  return (
    <div className={PAGE} aria-busy="true" aria-label="Chargement">
      <div className="flex flex-col gap-6 lg:flex-row-reverse lg:items-start lg:justify-between lg:gap-8">
        <Skeleton className="h-12 w-full rounded-[10px] lg:max-w-sm" />
        <div>
          <Skeleton className="h-9 w-56 rounded-lg" />
          <Skeleton className="mt-2 h-5 w-32 rounded-md" />
        </div>
      </div>
      <div className={`mt-8 p-5 sm:p-6 ${CARTE}`}>
        <Skeleton className="h-7 w-64 max-w-full rounded-lg" />
        <Skeleton className="mt-5 h-12 w-full rounded-[10px] sm:w-52" />
      </div>
      <Skeleton className="mt-14 h-7 w-40 rounded-lg" />
      <div className={`mt-6 ${GROUPE}`}>
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex min-h-[4.75rem] flex-col justify-center gap-2 px-4 sm:px-5">
            <Skeleton className="h-4 w-2/5 rounded-md" />
            <Skeleton className="h-4 w-3/5 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}

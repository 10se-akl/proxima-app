"use client";

import { IconePlus } from "@/components/projet/icones";
import { BOUTON_PLEIN } from "@/components/ui/recettes";

// Les états vides invitent à capturer, par la même porte que le [+] de la
// navigation (components/dashboard/Navigation.tsx) : il n'en existe qu'une.
export function BoutonCapture({ libelle = "Nouveau projet" }: { libelle?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("compyo:ouvrir-capture"))} className={BOUTON_PLEIN}>
      <IconePlus className="h-5 w-5" />
      {libelle}
    </button>
  );
}

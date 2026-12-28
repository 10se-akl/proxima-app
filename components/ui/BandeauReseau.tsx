"use client";

import { useEffect, useState } from "react";

// ============================================================
// Refonte (02/10) — règle 14 de docs/langage-interface.md : « Hors
// ligne : le dire, ne rien promettre ».
//
// Une ligne, dans le flux (jamais en fixed : elle ne doit décaler ni la
// barre du bas ni les boutons collants), qui n'apparaît que sur
// l'événement « offline » — pas sur la valeur initiale de
// navigator.onLine, qui se trompe souvent en 4G faible. Elle ne promet
// rien : aucune écriture n'est mise en file d'attente (public/sw.js),
// c'est l'erreur sur la ligne touchée qui fait foi.
// ============================================================
export function BandeauReseau() {
  const [horsLigne, setHorsLigne] = useState(false);

  useEffect(() => {
    const couper = () => setHorsLigne(true);
    const retablir = () => setHorsLigne(false);
    window.addEventListener("offline", couper);
    window.addEventListener("online", retablir);
    return () => {
      window.removeEventListener("offline", couper);
      window.removeEventListener("online", retablir);
    };
  }, []);

  return (
    <div aria-live="polite">
      {horsLigne && (
        <p className="sur-pret mx-2 mt-2 flex min-h-12 items-center gap-3 rounded-[24px] rounded-bl-[8px] bg-pret px-5 font-display text-[18px] font-bold text-ink">
          <span className="h-2 w-2 shrink-0 rounded-full bg-ink" aria-hidden="true" />
          Pas de réseau.
        </p>
      )}
    </div>
  );
}

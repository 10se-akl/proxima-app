"use client";

import { useState, type ReactNode } from "react";
import { CLASSE_LIGNES, LIGNES_MAX, VoirTout, aCouper } from "./BlocsCalmes";

/** Trois lignes, puis « Voir les N » qui ouvre le reste sur place : une
 *  liste mêlée (devis, factures, projets) n'a pas de page « tout voir ». */
export function ListeDepliable({ lignes }: { lignes: ReactNode[] }) {
  const [ouvert, setOuvert] = useState(false);
  const coupe = !ouvert && aCouper(lignes.length);
  return (
    <>
      <div className={CLASSE_LIGNES}>{coupe ? lignes.slice(0, LIGNES_MAX) : lignes}</div>
      {coupe && <VoirTout nombre={lignes.length} surClic={() => setOuvert(true)} />}
    </>
  );
}

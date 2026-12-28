"use client";

import { useState } from "react";

// La semaine de Thomas Durand (inventée) : quatre jours pris, vendredi
// libre. On appuie sur vendredi, le rendez-vous se pose et passe au vert.
const JOURS = [
  { jour: "Lun.", quoi: "Salle de bain, M. Roux" },
  { jour: "Mar.", quoi: "Salle de bain, M. Roux" },
  { jour: "Mer.", quoi: "Chauffe-eau, Mme Petit" },
  { jour: "Jeu.", quoi: "Descente de gouttière. Pluie annoncée." },
];

export function Semaine() {
  const [pose, setPose] = useState(false);
  return (
    <ul className="fil-semaine">
      {JOURS.map((j) => (
        <li key={j.jour} className="fil-jour">
          <b>{j.jour}</b>
          <span>{j.quoi}</span>
        </li>
      ))}
      <li className="contents">
        <button type="button" className={`fil-jour ${pose ? "pose" : "libre"}`} aria-pressed={pose} onClick={() => setPose(!pose)}>
          <b>Ven.</b>
          <span>{pose ? "Fuite sous l’évier, Mme Dupont. C’est posé." : "Libre. Appuyez pour poser le rendez-vous."}</span>
        </button>
      </li>
    </ul>
  );
}

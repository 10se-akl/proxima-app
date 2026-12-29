"use client";

import { useRef, useState } from "react";

// Les deux gestes qu'on peut essayer sur l'accueil. Rien ne part : ce sont
// des exemples, et c'est écrit dessous.

/** La réponse préparée, puis envoyée. Le texte est celui du vrai modèle
 *  « Bien reçu » (lib/messagesClient.ts). */
export function ReponsePrete() {
  const [envoye, setEnvoye] = useState(false);
  const etat = useRef<HTMLParagraphElement>(null);
  return (
    <div className="k-carte">
      <div className="k-bloc">
        <p className="k-qui">Mme Dupont</p>
        <p>Bonjour, j’ai une fuite sous l’évier. Vous pouvez passer cette semaine&nbsp;? 12 rue Garibaldi, à Lyon.</p>
      </div>
      <div className="k-bloc">
        <p className="k-qui">Votre réponse, déjà écrite</p>
        <p>Bonjour, bien reçu votre message. Je suis sur un chantier, je vous rappelle ce soir. Thomas Durand</p>
        <div className="k-actions">
          {!envoye && (
            <button
              type="button"
              className="k-bouton clair"
              onClick={() => {
                setEnvoye(true);
                etat.current?.focus({ preventScroll: true });
              }}
            >
              Envoyer
            </button>
          )}
          <p ref={etat} tabIndex={-1} aria-live="polite" className="k-aide">
            {envoye ? "Envoyé, de votre téléphone. Vous finissez de manger." : "C’est un essai : rien ne part."}
          </p>
        </div>
      </div>
    </div>
  );
}

// La semaine de Thomas Durand (inventée) : quatre jours pris, vendredi libre.
const JOURS = [
  { jour: "Lun.", quoi: "Salle de bain, M. Roux" },
  { jour: "Mar.", quoi: "Salle de bain, M. Roux" },
  { jour: "Mer.", quoi: "Chauffe-eau, Mme Petit" },
  { jour: "Jeu.", quoi: "Gouttière, M. Morel", note: "Pluie annoncée" },
];

/** On appuie sur vendredi, le rendez-vous se pose. */
export function Semaine() {
  const [pose, setPose] = useState(false);
  return (
    <ul className="k-carte k-semaine">
      {JOURS.map((j) => (
        <li key={j.jour}>
          <b>{j.jour}</b>
          <span>
            {j.quoi}
            {j.note && <small>{j.note}</small>}
          </span>
        </li>
      ))}
      <li>
        <b>Ven.</b>
        <span>{pose ? "Fuite sous l’évier, Mme Dupont" : "Libre"}</span>
        <button type="button" className="k-bouton clair" aria-pressed={pose} onClick={() => setPose(!pose)}>
          {pose ? "Retirer" : "Poser le rendez-vous"}
        </button>
      </li>
    </ul>
  );
}

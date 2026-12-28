"use client";

import { useRef, useState } from "react";
import { Ecran } from "./Fil";

// La seule chose à toucher sur l'accueil : la réponse préparée (jaune, à
// gauche) devient un message envoyé (vert, à droite) quand on appuie. C'est
// tout le produit en un geste. Le texte est celui du vrai modèle « Bien
// reçu » (lib/messagesClient.ts).
export function ReponsePrete() {
  const [envoye, setEnvoye] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);

  return (
    <div className={`fil-bulle fil-large deux ${envoye ? "fil-envoye" : "fil-pret"}`}>
      <div className="fil-dedans">
      <h2 ref={titre} tabIndex={-1} aria-live="polite">
        {envoye ? "Envoyé, de votre téléphone." : "Votre réponse est déjà écrite."}
      </h2>
      <p className={`fil-feuille${envoye ? " partie" : ""}`}>
        {"Bonjour, bien reçu votre message. Je suis sur un chantier, je vous rappelle ce soir.\nThomas Durand"}
      </p>
      {envoye ? (
        <p>Mme Dupont sait que vous l’avez lue. Vous finissez de manger.</p>
      ) : (
        <div className="fil-ligne">
          <button
            type="button"
            className="fil-bouton"
            onClick={() => {
              setEnvoye(true);
              titre.current?.focus({ preventScroll: true });
            }}
          >
            Envoyer
          </button>
          <span className="fil-aide">C’est un essai&nbsp;: rien ne part.</span>
        </div>
      )}
      <p>Son nom, son adresse et son besoin sont rangés dans un projet. Vous relisez avant de le créer.</p>
      </div>
      <Ecran
        nom="nouveau-coller"
        alt="Écran de Compyo : le message du client est collé, le bouton « Préparer le projet » est en dessous."
      />
    </div>
  );
}

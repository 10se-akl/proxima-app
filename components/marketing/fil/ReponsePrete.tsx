"use client";

import { useRef, useState } from "react";

// Tout le produit en un geste : la réponse préparée (jaune) devient un
// message envoyé (vert) quand on appuie, et c'est l'écran entier qui change
// de couleur, à partir du doigt. Le texte est celui du vrai modèle « Bien
// reçu » (lib/messagesClient.ts).
export function ReponsePrete() {
  const [envoye, setEnvoye] = useState(false);
  const plan = useRef<HTMLElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);

  function envoyer(e: React.MouseEvent<HTMLButtonElement>) {
    const cadre = plan.current?.getBoundingClientRect();
    const bouton = e.currentTarget.getBoundingClientRect();
    if (cadre) {
      plan.current?.style.setProperty("--x", `${bouton.left + bouton.width / 2 - cadre.left}px`);
      plan.current?.style.setProperty("--y", `${bouton.top + bouton.height / 2 - cadre.top}px`);
    }
    setEnvoye(true);
    titre.current?.focus({ preventScroll: true });
  }

  return (
    <section ref={plan} aria-labelledby="titre-reponse" className={`fil-plan compyo geste${envoye ? " parti" : ""}`}>
      <div className="fil-cote">
        <div className="fil-dans">
          <h2 id="titre-reponse" ref={titre} tabIndex={-1} aria-live="polite" className="fil-grand">
            {envoye ? "Envoyé, de votre téléphone." : "Votre réponse est déjà écrite."}
          </h2>
          <p>
            {envoye
              ? "Mme Dupont sait que vous l’avez lue. Vous finissez de manger."
              : "Son nom, son adresse et son besoin sont rangés dans un projet. Vous relisez avant de le créer."}
          </p>
        </div>
        <div className="fil-dans">
          <p className="fil-feuille lettre">
            {"Bonjour, bien reçu votre message. Je suis sur un chantier, je vous rappelle ce soir.\nThomas Durand"}
          </p>
          {!envoye && (
            <div className="fil-ligne">
              <button type="button" className="fil-bouton" onClick={envoyer}>
                Envoyer
              </button>
              <span className="fil-aide">C’est un essai&nbsp;: rien ne part.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

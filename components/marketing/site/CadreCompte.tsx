import Link from "./Lien";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import "./site.css";

// Les pages de compte (créer, se connecter, mot de passe) : le logo, le
// titre, le formulaire dans une carte. Pas de menu : une seule chose à faire.
export function CadreCompte({
  titre,
  texte,
  retour = { href: "/", texte: "Retour" },
  carte = true,
  children,
}: {
  titre: string;
  texte?: React.ReactNode;
  retour?: { href: string; texte: string } | null;
  /** false : un simple message et son bouton, sans carte autour. */
  carte?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="k-site">
      <header className="k-entete">
        <div className="k-cadre k-barre">
          <Link href="/" className="k-logo" aria-label="Compyo, accueil">
            <CompyoMark taille={26} variante="mono" />
            <span aria-hidden="true">Compyo</span>
          </Link>
          {retour && (
            <Link href={retour.href} className="k-retour">
              {retour.texte}
            </Link>
          )}
        </div>
      </header>
      <main id="contenu" className="k-compte">
        <h1>{titre}</h1>
        {texte && <p className="k-chapeau">{texte}</p>}
        <div className={carte ? "k-carte k-compte-corps" : "k-compte-suite"}>{children}</div>
      </main>
    </div>
  );
}

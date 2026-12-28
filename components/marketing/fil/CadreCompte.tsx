import Link from "@/components/marketing/fil/Lien";
import { CompyoMark } from "@/components/marketing/CompyoMark";
import { PolicesSite } from "./PolicesSite";
import "./fil.css";

// Les pages de compte (créer, se connecter, mot de passe) : le logo, le
// titre, le formulaire. Pas de menu : une seule chose à faire.
export function CadreCompte({
  titre,
  texte,
  retour = { href: "/", texte: "Retour" },
  children,
}: {
  titre: string;
  texte?: React.ReactNode;
  retour?: { href: string; texte: string } | null;
  children: React.ReactNode;
}) {
  return (
    <div className="fil-compte">
      <PolicesSite />
      <header className="fil-entete">
        <div className="fil-cadre fil-barre">
          <Link href="/" className="fil-logo" aria-label="Compyo, accueil">
            <CompyoMark taille={32} />
            <span aria-hidden="true">Compyo</span>
          </Link>
          {retour && (
            <Link href={retour.href} className="fil-ouvrir-lien">
              {retour.texte}
            </Link>
          )}
        </div>
      </header>
      <main id="contenu" className="fil-compte-corps">
        <h1>{titre}</h1>
        {texte && <p className="fil-accroche" style={{ marginTop: 12 }}>{texte}</p>}
        <div className="fil-compte-forme">{children}</div>
      </main>
    </div>
  );
}

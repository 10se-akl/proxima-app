import { PageFil } from "./fil/Fil";

// Le gabarit des trois pages juridiques : l'en-tête et le pied du site, et un
// texte à lire, sans bulle ni couleur. Une page légale se lit, elle ne
// séduit pas.
export function LayoutJuridique({
  titre,
  misAJour,
  children,
}: {
  titre: string;
  misAJour: string;
  children: React.ReactNode;
}) {
  return (
    <PageFil appel={false}>
      <div className="fil-cadre fil-haut">
        <h1 className="fil-h1-simple">{titre}</h1>
        <p className="fil-petit">Dernière mise à jour : {misAJour}</p>
      </div>
      <div className="fil-section fil-cadre">
        <div className="fil-prose fil-legal">{children}</div>
      </div>
    </PageFil>
  );
}

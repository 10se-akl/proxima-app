import { Page, Tete } from "./site/Page";

// Le gabarit des trois pages juridiques : l'en-tête et le pied du site, et un
// texte à lire. Une page légale se lit, elle ne séduit pas.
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
    <Page appel={false}>
      <Tete titre={titre} texte={`Dernière mise à jour : ${misAJour}`} />
      <div className="k-cadre k-suite">
        <div className="k-prose k-legal">{children}</div>
      </div>
    </Page>
  );
}

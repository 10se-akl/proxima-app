import { fr } from "./fr";
import { totalLigne, totaux, type LigneExemple } from "@/components/marketing/metiers/exemplesMetiers";

function euros(n: number): string {
  const [entier, centimes] = n.toFixed(2).split(".");
  return `${entier.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")},${centimes}\u00a0€`;
}

// Un devis à lire, pas une capture : quantité, prix unitaire, HT, TVA, TTC.
// 29/12/2026 (relecture « Gérard ») : sans la quantité ni le total HT, les
// lignes ne tombaient pas sur le total, et il croyait à une erreur.
export function DevisExemple({
  lignes,
  tvaPct,
  titre,
  pour,
}: {
  lignes: LigneExemple[];
  tvaPct: number;
  /** L'en-tête du papier : « Devis n° 2026-014 », et pour qui. */
  titre?: string;
  pour?: string;
}) {
  const somme = totaux({ lignes, tvaPct });
  return (
    <div className="fil-feuille fil-devis">
      {titre && (
        <p className="fil-devis-tete">
          {titre}
          {pour && <span>{pour}</span>}
        </p>
      )}
      <ul className="fil-lignes">
        {lignes.map((l) => (
          <li key={l.designation}>
            <span>
              {fr(l.designation)}
              {l.quantite !== 1 && (
                <small>
                  {String(l.quantite).replace(".", ",")}&nbsp;{l.unite} × {euros(l.prixUnitaire)}
                </small>
              )}
            </span>
            <span>{euros(totalLigne(l))}</span>
          </li>
        ))}
      </ul>
      <dl className="fil-totaux">
        <div>
          <dt>Total HT</dt>
          <dd>{euros(somme.ht)}</dd>
        </div>
        <div>
          <dt>TVA {String(tvaPct).replace(".", ",")}&nbsp;%</dt>
          <dd>{euros(somme.tva)}</dd>
        </div>
        <div className="ttc">
          <dt>Total TTC</dt>
          <dd>{euros(somme.ttc)}</dd>
        </div>
      </dl>
    </div>
  );
}

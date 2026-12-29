import { fr } from "./fr";
import { totalLigne, totaux, type LigneExemple } from "@/components/marketing/metiers/exemplesMetiers";

export function euros(n: number): string {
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
  etat,
}: {
  lignes: LigneExemple[];
  tvaPct: number;
  titre: React.ReactNode;
  etat?: React.ReactNode;
}) {
  const somme = totaux({ lignes, tvaPct });
  return (
    <div className="k-carte">
      <p className="k-carte-tete">
        <b>{titre}</b>
        {etat}
      </p>
      <ul className="k-lignes">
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
      <dl className="k-totaux">
        <div>
          <dt>Total HT</dt>
          <dd>{euros(somme.ht)}</dd>
        </div>
        <div>
          <dt>TVA {String(tvaPct).replace(".", ",")}&nbsp;%</dt>
          <dd>{euros(somme.tva)}</dd>
        </div>
        <div>
          <dt>Total TTC</dt>
          <dd>{euros(somme.ttc)}</dd>
        </div>
      </dl>
    </div>
  );
}

import { memeMois, nomCourt, libelle, type Mois } from "@/lib/moisParis";
import { euros } from "@/components/ui/recettes";

// ============================================================
// Six mois d'activité, en barres (21/09).
//
// En HTML/CSS, pas en SVG : dans un SVG, les textes (montants, mois)
// rétrécissent avec le dessin. Sur un téléphone de 390 px, ils tombaient à
// 5 px — illisibles. Ici, chaque barre est une boîte dont la hauteur est
// un pourcentage, et les textes gardent leur taille réelle à toutes les
// largeurs. Rendu côté serveur, sans bibliothèque, sans JavaScript.
//
// Deux séries seulement, toujours les mêmes couleurs : signé (à l'encre)
// et encaissé (en vert, la couleur de l'argent qui rentre — design v3,
// 24/10 : plus de terracotta). Au-delà, un graphique ne se lit plus en deux
// secondes — c'est tout le temps qu'un artisan lui donnera. Pas de
// dégradé ; les graduations et les repères restent discrets (steel, filet).
//
// Pour les lecteurs d'écran, le graphique est décrit par un vrai tableau
// (masqué à l'écran), pas par une phrase approximative.
// ============================================================

type Point = { mois: Mois; signe: number; encaisse: number };

// Graduation "ronde" au-dessus du maximum : 1 000, 2 000, 2 500, 5 000…
// Un axe qui s'arrête à 3 847 € se lit mal.
function plafondRond(max: number): number {
  if (max <= 0) return 1000;
  const puissance = Math.pow(10, Math.floor(Math.log10(max)));
  for (const pas of [1, 2, 2.5, 5, 10]) {
    if (pas * puissance >= max) return pas * puissance;
  }
  return 10 * puissance;
}

function Barre({ valeur, max, couleur }: { valeur: number; max: number; couleur: string }) {
  // Une valeur non nulle garde toujours 2 % de hauteur : un petit montant
  // doit se voir, pas disparaître dans la ligne de base.
  const hauteur = valeur <= 0 ? 0 : Math.max(2, (valeur / max) * 100);
  return (
    <div
      aria-hidden
      className={`w-full max-w-[2.75rem] rounded-t-[10px] ${couleur}`}
      style={{ height: `${hauteur}%` }}
    />
  );
}

export function GraphiqueActivite({ points, moisActif }: { points: Point[]; moisActif: Mois }) {
  const max = plafondRond(Math.max(...points.flatMap((p) => [p.signe, p.encaisse])));
  const vide = points.every((p) => p.signe === 0 && p.encaisse === 0);

  return (
    <figure>
      <div className="flex gap-3">
        {/* Graduations, en vrais textes */}
        <div
          aria-hidden
          className="flex h-52 shrink-0 flex-col justify-between whitespace-nowrap text-right text-[15px] leading-none tabular-nums text-steel sm:h-72"
        >
          <span>{euros(max)}</span>
          <span>{euros(max / 2)}</span>
          <span>0</span>
        </div>

        <div className="relative min-w-0 flex-1">
          {/* Lignes de repère : haut, milieu, base */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-52 sm:h-72">
            <div className="absolute inset-x-0 top-[6px] border-t-2 border-gris-clair" />
            <div className="absolute inset-x-0 top-1/2 border-t border-gris-clair" />
            <div className="absolute inset-x-0 bottom-0 border-t-[3px] border-ink" />
          </div>

          <div className="relative flex h-52 items-end sm:h-72">
            {points.map((p) => {
              const actif = memeMois(p.mois, moisActif);
              return (
                <div
                  key={`${p.mois.annee}-${p.mois.mois}`}
                  // 25/10 — toutes les barres dans les couleurs de la légende
                  // (les mois passés étaient grisés par opacité : l'encre
                  // devenait grise et ne répondait plus à la légende). Le
                  // mois regardé se repère à un fond en creux et à son nom
                  // en gras.
                  className={`flex h-full flex-1 items-end justify-center gap-[3px] rounded-t-[16px] px-1 ${actif ? "bg-client" : ""}`}
                >
                  <Barre valeur={p.signe} max={max} couleur="bg-ink" />
                  <Barre valeur={p.encaisse} max={max} couleur="bg-envoi" />
                </div>
              );
            })}
            {vide && (
              <p className="absolute inset-x-0 top-1/3 px-4 text-center text-[15px] text-steel">
                Rien de signé ni d&apos;encaissé sur ces six mois pour l&apos;instant.
              </p>
            )}
          </div>

          <div aria-hidden className="mt-2 flex">
            {points.map((p) => (
              <span
                key={`l-${p.mois.annee}-${p.mois.mois}`}
                className={`flex-1 text-center text-[15px] ${
                  memeMois(p.mois, moisActif) ? "font-display font-bold text-ink" : "text-steel"
                }`}
              >
                {nomCourt(p.mois)}
              </span>
            ))}
          </div>
        </div>
      </div>

      <figcaption className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-steel">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-4 w-4 rounded-[5px] bg-ink" /> Signé (devis acceptés)
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="h-4 w-4 rounded-[5px] bg-envoi" /> Encaissé (factures payées)
        </span>
      </figcaption>

      {/* 27/09 — « sr-only » sur un <div> et non sur le <table> : un tableau
          refuse de rétrécir à 1 px, et celui-ci élargissait toute la page
          Bilan sur téléphone (barre du bas coupée, défilement de côté). */}
      <div className="sr-only">
        <table>
          <caption>Montants signés et encaissés, TTC, sur les six derniers mois</caption>
          <thead>
            <tr>
              <th scope="col">Mois</th>
              <th scope="col">Signé</th>
              <th scope="col">Encaissé</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={`t-${p.mois.annee}-${p.mois.mois}`}>
                <th scope="row">{libelle(p.mois)}</th>
                <td>{euros(p.signe)}</td>
                <td>{euros(p.encaisse)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}

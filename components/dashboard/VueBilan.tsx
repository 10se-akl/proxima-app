import Link from "next/link";
import { evolution, type Activite, type ChiffresMois } from "@/lib/activite";
import type { DetailHeures } from "@/lib/bilan-mensuel";
import { cle, decaler, libelle, memeMois, nomMois, type Mois } from "@/lib/moisParis";
import { LABEL_TYPE_CHANTIER } from "@/lib/libellesChantier";
import { CLASSE_PAGE_LARGE, EnTetePage } from "@/components/ui/EnTetePage";
import {
  BOUTON_CLAIR,
  BOUTON_ICONE,
  CARTE_PLEINE,
  ETIQUETTE,
  FOCUS,
  FORME_ETIQUETTE,
  MONTANT,
  SECONDAIRE,
  TITRE_CARTE,
  euros,
} from "@/components/ui/recettes";
import { IconeChevron } from "@/components/projet/icones";
import { GraphiqueActivite } from "@/components/dashboard/GraphiqueActivite";

// ============================================================
// L'affichage du bilan, séparé de sa lecture (21/09) — voir
// app/dashboard/bilan/page.tsx pour les données et le pourquoi de la
// refonte. Séparé pour pouvoir être vérifié avec des données d'exemple,
// sans session ni base, exactement comme components/marketing/
// AvisGoogle.tsx (VueAvisGoogle).
//
// « Bilan » en titre et le mois entre deux flèches juste dessous.
// ============================================================


function pluriel(n: number, un: string, plusieurs: string): string {
  return `${n} ${n > 1 ? plusieurs : un}`;
}

function Evolution({
  actuel,
  precedent,
  reference,
}: {
  actuel: number;
  precedent: number;
  reference: string;
}) {
  const e = evolution(actuel, precedent);
  if (e.sens === "aucun") return null;
  if (e.sens === "nouveau") {
    return <p className="mt-1 text-sm text-steel">Rien sur {reference}</p>;
  }
  if (e.sens === "stable") {
    return <p className="mt-1 text-sm text-steel">Comme {reference}</p>;
  }
  const hausse = e.sens === "hausse";
  return (
    <p className={`mt-1 text-sm ${hausse ? "font-medium text-succes" : "text-steel"}`}>
      <span aria-hidden>{hausse ? "▲" : "▼"}</span>
      <span className="sr-only">{hausse ? "En hausse de" : "En baisse de"}</span> {e.pourcentage}&nbsp;%{" "}
      <span className="font-normal text-steel">vs&nbsp;{reference}</span>
    </p>
  );
}

function Chiffre({
  titre,
  valeur,
  detail,
  cleChiffre,
  actuel,
  precedent,
  reference,
}: {
  titre: string;
  valeur: string;
  detail?: string;
  cleChiffre: keyof ChiffresMois;
  actuel: ChiffresMois;
  precedent: ChiffresMois;
  reference: string;
}) {
  // 27/09 — deux chiffres par ligne au téléphone : la taille suit la largeur
  // de la case ET la longueur du texte, sinon « 9 850,40 € » en déborde. Un
  // navigateur qui ne connaît pas « cqi » garde la taille fixe.
  return (
    <div className="min-w-0 bg-surface p-4 [container-type:inline-size] sm:p-5">
      <p className="text-base text-steel">{titre}</p>
      <p
        className="mt-1 whitespace-nowrap text-section font-semibold tabular-nums text-ink"
        style={{ fontSize: `min(1.625rem, ${(170 / Math.max(valeur.length, 1)).toFixed(1)}cqi)` }}
      >
        {valeur}
      </p>
      {detail && <p className="mt-1 text-sm text-steel [text-wrap:pretty]">{detail}</p>}
      <Evolution actuel={actuel[cleChiffre]} precedent={precedent[cleChiffre]} reference={reference} />
    </div>
  );
}

export function VueBilan({
  activite,
  temps,
  mois,
  courant,
}: {
  activite: Activite;
  temps: { heuresGagnees: number; detailHeures: DetailHeures[] };
  mois: Mois;
  courant: Mois;
}) {
  const precedent = decaler(mois, -1);
  const suivant = decaler(mois, 1);
  const reference = activite.enCours
    ? `1er⁠–⁠${activite.jourCompare} ${nomMois(precedent)}`
    : nomMois(precedent);

  const { actuel } = activite;
  // Même garde-fou que l'ancien bilan : un devis envoyé fin août et
  // accepté en septembre compte en acceptés sans compter en envoyés. Une
  // proportion au-delà de 100 % se contredirait elle-même : on ne
  // l'affiche que quand elle reste cohérente.
  const taux =
    actuel.devisEnvoyes > 0 && actuel.devisAcceptes <= actuel.devisEnvoyes
      ? Math.round((actuel.devisAcceptes / actuel.devisEnvoyes) * 100)
      : null;

  const chantiersChiffres = activite.chantiersTermines.filter((c) => c.parJour !== null);
  const moisAffiche = libelle(mois).charAt(0).toUpperCase() + libelle(mois).slice(1);

  return (
    <div className={CLASSE_PAGE_LARGE}>
      {/* En-tête et navigation entre les mois. */}
      <EnTetePage
        titre="Bilan"
        sousTitre={activite.enCours ? `Mois en cours · chiffres au ${activite.jourCompare} ${nomMois(mois)}` : "Mois terminé"}
        actions={
          !memeMois(mois, courant) ? (
            <Link href="/dashboard/bilan" className={BOUTON_CLAIR}>
              Mois en cours
            </Link>
          ) : undefined
        }
      >
        <nav aria-label="Changer de mois" className="flex items-center gap-2">
          <Link href={`/dashboard/bilan?mois=${cle(precedent)}`} className={BOUTON_ICONE} aria-label={`Voir ${libelle(precedent)}`}>
            <IconeChevron className="h-6 w-6 rotate-180" />
          </Link>
          <p className="min-w-0 flex-1 text-center text-base font-semibold text-ink sm:flex-none sm:px-2">{moisAffiche}</p>
          {activite.enCours ? (
            <span aria-disabled className={`${BOUTON_ICONE} opacity-40`}>
              <IconeChevron className="h-6 w-6" />
              <span className="sr-only">Pas de mois suivant</span>
            </span>
          ) : (
            <Link href={`/dashboard/bilan?mois=${cle(suivant)}`} className={BOUTON_ICONE} aria-label={`Voir ${libelle(suivant)}`}>
              <IconeChevron className="h-6 w-6" />
            </Link>
          )}
        </nav>
      </EnTetePage>

      {/* Les quatre chiffres du mois */}
      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-gris-clair bg-gris-clair shadow-carte lg:grid-cols-4">
        <Chiffre
          titre="Signé"
          valeur={euros(actuel.signe)}
          detail={actuel.devisAcceptes > 0 ? `${pluriel(actuel.devisAcceptes, "devis accepté", "devis acceptés").replace(/ /g, " ")}, TTC` : "TTC"}
          cleChiffre="signe"
          actuel={actuel}
          precedent={activite.precedent}
          reference={reference}
        />
        <Chiffre
          titre="Encaissé"
          valeur={euros(actuel.encaisse)}
          detail="Factures payées, TTC"
          cleChiffre="encaisse"
          actuel={actuel}
          precedent={activite.precedent}
          reference={reference}
        />
        <Chiffre
          titre="Devis envoyés"
          valeur={String(actuel.devisEnvoyes)}
          cleChiffre="devisEnvoyes"
          actuel={actuel}
          precedent={activite.precedent}
          reference={reference}
        />
        <Chiffre
          titre="Devis acceptés"
          valeur={String(actuel.devisAcceptes)}
          detail={taux !== null ? `${taux} % des devis envoyés ce mois` : undefined}
          cleChiffre="devisAcceptes"
          actuel={actuel}
          precedent={activite.precedent}
          reference={reference}
        />
      </div>

      {/* Ce qui reste dû : une photographie d'aujourd'hui, pas un chiffre
          du mois — c'est ce que les artisans regardent en premier. */}
      {activite.aEncaisser.nombre > 0 && (
        <Link
          href="/dashboard/factures"
          className={`mt-4 flex items-center gap-3 ${CARTE_PLEINE} ${FOCUS}`}
        >
          <span className="min-w-0 flex-1">
            <span className="block text-base font-semibold text-ink">À encaisser aujourd&apos;hui</span>
            <span className="mt-0.5 block text-sm text-steel">
              {pluriel(activite.aEncaisser.nombre, "facture en attente", "factures en attente")}
            </span>
            {activite.aEncaisser.enRetard > 0 && (
              <span className="block text-sm font-medium text-alerte-orange">
                dont {activite.aEncaisser.enRetard}&nbsp;après échéance
              </span>
            )}
          </span>
          <span className={`shrink-0 text-carte ${MONTANT}`}>{euros(activite.aEncaisser.total)}</span>
          <IconeChevron className="h-5 w-5 shrink-0 text-steel" />
        </Link>
      )}

      {/* Six mois */}
      <section aria-labelledby="titre-six-mois" className={`mt-4 ${CARTE_PLEINE}`}>
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="titre-six-mois" className={TITRE_CARTE}>
            Les six derniers mois
          </h2>
          <p className="text-sm text-steel">TTC</p>
        </div>
        <div className="mt-5">
          <GraphiqueActivite points={activite.historique} moisActif={mois} />
        </div>
      </section>

      {/* Chantiers terminés : le temps face à l'argent */}
      <section aria-labelledby="titre-chantiers-termines" className={`mt-4 ${CARTE_PLEINE}`}>
        <h2 id="titre-chantiers-termines" className={TITRE_CARTE}>
          Chantiers terminés en {nomMois(mois)}
        </h2>
        {activite.chantiersTermines.length === 0 ? (
          <p className={`mt-2 max-w-2xl ${SECONDAIRE}`}>
            Aucun chantier marqué terminé {activite.enCours ? "pour l'instant ce mois-ci" : "ce mois-là"}.
            Quand vous passez un projet en « Terminé », il apparaît ici avec sa durée et ce qu&apos;il a
            rapporté par jour.
          </p>
        ) : (
          <>
            <ul className="mt-3 divide-y divide-gris-clair">
              {activite.chantiersTermines.map((c, i) => (
                <li key={c.demandeId} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
                  <Link href={`/dashboard/demandes/${c.demandeId}`} className={`min-w-0 rounded-[6px] text-base sm:hover:underline ${FOCUS}`}>
                    <span className="font-semibold text-ink">{c.client}</span>
                    {LABEL_TYPE_CHANTIER[c.typeChantier] && (
                      <span className="text-steel"> · {LABEL_TYPE_CHANTIER[c.typeChantier]}</span>
                    )}
                    {/* Le premier de la liste (triée) est celui qui a le moins
                        rapporté par jour — dit sans jugement, seulement s'il y
                        a au moins deux chantiers à comparer. */}
                    {i === 0 && chantiersChiffres.length >= 2 && c.parJour !== null && (
                      <span className={`ml-2 align-middle ${FORME_ETIQUETTE} ${ETIQUETTE.neutre}`}>le moins par jour</span>
                    )}
                  </Link>
                  <span className="flex items-baseline gap-4 text-base tabular-nums">
                    <span className="text-steel">
                      {c.jours !== null ? pluriel(c.jours, "jour", "jours") : "durée inconnue"}
                    </span>
                    <span className="whitespace-nowrap text-steel">{c.montant !== null ? euros(c.montant) : "—"}</span>
                    <span className={`min-w-[6.5rem] whitespace-nowrap text-right ${MONTANT}`}>
                      {c.parJour !== null ? `${euros(c.parJour)} / jour` : "—"}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-steel">
              Durée comptée du démarrage à la fin du chantier (les dates que vous avez indiquées),
              week-ends compris. Montant du devis accepté, TTC. Compyo ne connaît pas vos heures
              réelles : c&apos;est un repère pour comparer vos chantiers entre eux, pas une rentabilité.
            </p>
          </>
        )}
      </section>

      {/* Deux repères plus discrets */}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className={CARTE_PLEINE}>
          <p className="text-base text-steel">Délai de signature</p>
          {activite.delaiSignatureJours !== null ? (
            <>
              <p className="mt-1 text-section font-semibold text-ink">
                {activite.delaiSignatureJours < 1
                  ? "Moins d'un jour"
                  : pluriel(Math.round(activite.delaiSignatureJours), "jour", "jours")}
              </p>
              <p className="mt-1 text-sm text-steel">
                Entre l&apos;envoi du devis et son acceptation, pour la moitié de vos clients ce mois-ci.
              </p>
            </>
          ) : (
            <p className={`mt-1 ${SECONDAIRE}`}>Aucun devis accepté sur ce mois pour le calculer.</p>
          )}
        </div>
        <div className={CARTE_PLEINE}>
          <p className="text-base text-steel">Temps gagné avec Compyo (estimation)</p>
          <p className="mt-1 text-section font-semibold tabular-nums text-ink">
            {String(temps.heuresGagnees).replace(".", ",")}&nbsp;h
          </p>
          {temps.detailHeures.length > 0 ? (
            <ul className="mt-1 space-y-0.5">
              {temps.detailHeures.map((d) => (
                <li key={d.libelle} className="text-sm text-steel">
                  {d.libelle} : {d.occurrences} × ~{Math.round(d.minutes / d.occurrences)} min
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-steel">Rien à compter sur ce mois pour l&apos;instant.</p>
          )}
        </div>
      </div>

      <p className="mt-6 max-w-3xl text-sm text-steel">
        « Signé » additionne les devis acceptés dans le mois, que ce soit par signature en ligne ou
        marqués acceptés à la main. « Encaissé » additionne les factures marquées payées, à la date du
        paiement. Le temps gagné est une estimation, selon la méthode détaillée ci-dessus.
      </p>
    </div>
  );
}

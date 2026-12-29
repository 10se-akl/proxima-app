import Link from "next/link";
import type { ReactNode } from "react";
import { evolution } from "@/lib/activite";
import { cle, decaler, libelle, nomMois } from "@/lib/moisParis";
import type { Part, Statistiques } from "@/lib/statistiques/calculerStatistiques";
import { Bloc, PageAdmin, Partie } from "@/components/admin/Cadre";
import { BOUTON_CREUX, CARTE_PLEINE, FOCUS, MONTANT, PANNEAU_NUIT, PANNEAU_PRET, SECONDAIRE } from "@/components/ui/recettes";
import { Anneau, BarresJours, Entonnoir, ListeBarres } from "./Graphiques";
import { InterrupteurAppareil, InterrupteurExclusion } from "./Interrupteurs";

// ============================================================
// /admin/statistiques — l'affichage (22/09, « Le fil » le 29/12). Les
// données viennent de lib/statistiques/calculerStatistiques.ts ; séparé pour
// pouvoir être vérifié avec des données d'exemple, sans session ni base.
//
// Deux questions, dans cet ordre : qui vient sur le site, et que font les
// artisans dans l'app. Le parcours entre les deux (l'entonnoir) dit où ils
// décrochent — c'est le graphique qui dit quoi améliorer en premier.
// ============================================================

function nomPays(code: string): string {
  try {
    return new Intl.DisplayNames(["fr"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

function Evolution({ actuel, precedent, reference }: { actuel: number; precedent: number; reference: string }) {
  const e = evolution(actuel, precedent);
  if (e.sens === "aucun") return null;
  if (e.sens === "nouveau") return <p className="mt-1.5 text-base text-steel">Rien {reference}</p>;
  if (e.sens === "stable") return <p className="mt-1.5 text-base text-steel">Comme {reference}</p>;
  const hausse = e.sens === "hausse";
  return (
    <p className="mt-1.5 text-base leading-snug text-steel">
      <strong className={hausse ? "text-succes" : "text-ink"}>
        <span aria-hidden>{hausse ? "+" : "−"}</span>
        <span className="sr-only">{hausse ? "En hausse de " : "En baisse de "}</span>
        {e.pourcentage} %
      </strong>
      , contre {precedent.toLocaleString("fr-FR")} {reference}
    </p>
  );
}

/** Un chiffre de la rangée : le nombre d'abord, ce qu'il compte dessous. */
function Chiffre({ titre, valeur, detail, children }: { titre: string; valeur: string; detail?: string; children?: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className={`text-[clamp(2.75rem,8vw,4rem)] leading-none ${MONTANT}`}>{valeur}</p>
      <p className="mt-1.5 font-display text-[20px] font-bold leading-tight text-ink">{titre}</p>
      {detail && <p className="mt-0.5 text-base leading-snug text-steel">{detail}</p>}
      {children}
    </div>
  );
}

const avecPays = (parts: Part[]) => parts.map((p) => ({ ...p, nom: p.nom === "Autres" ? p.nom : nomPays(p.nom) }));
const FLECHE = `grid h-14 w-14 place-items-center rounded-full bg-paper-warm font-display text-[30px] font-bold leading-none text-ink sm:hover:bg-ink/20 ${FOCUS}`;

export function VueStatistiques({ stats }: { stats: Statistiques }) {
  const { site, app, mois } = stats;
  const precedent = decaler(mois, -1);
  // Le 30 mars se compare à tout février : pas de « 30 février » à l'écran.
  const joursAvant = new Date(Date.UTC(precedent.annee, precedent.mois + 1, 0)).getUTCDate();
  const jourAvant = Math.min(stats.jourCompare ?? joursAvant, joursAvant);
  const reference =
    !stats.enCours || jourAvant === joursAvant
      ? `en ${nomMois(precedent)}`
      : jourAvant === 1
        ? `le 1er ${nomMois(precedent)}`
        : `du 1er au ${jourAvant} ${nomMois(precedent)}`;
  const pagesParVisite = site.visiteurs > 0 ? (site.pagesVues / site.visiteurs).toFixed(1).replace(".", ",") : "—";
  const titre = libelle(mois);

  return (
    <PageAdmin
      large
      titre={titre.charAt(0).toUpperCase() + titre.slice(1)}
      phrase={stats.enCours ? `Mois en cours, jusqu'au ${stats.jourCompare === 1 ? "1er" : stats.jourCompare} ${nomMois(mois)}.` : "Mois terminé."}
      actions={
        <nav aria-label="Changer de mois" className="flex items-center gap-2">
          <Link href={`/admin/statistiques?mois=${cle(precedent)}`} className={FLECHE} aria-label={`Voir ${libelle(precedent)}`}>
            ‹
          </Link>
          {!stats.enCours && (
            <>
              <Link href={`/admin/statistiques?mois=${cle(decaler(mois, 1))}`} className={FLECHE} aria-label={`Voir ${libelle(decaler(mois, 1))}`}>
                ›
              </Link>
              <Link href="/admin/statistiques" className={BOUTON_CREUX}>
                Ce mois-ci
              </Link>
            </>
          )}
        </nav>
      }
    >
      {stats.migrationManquante && (
        <p className={`mt-8 text-[17px] ${PANNEAU_PRET}`}>
          La mesure des visites n&apos;est pas encore active : applique le <strong>Module 44</strong> dans Supabase (fichier{" "}
          <code>migration-44-statistiques.sql</code>). L&apos;usage de l&apos;application s&apos;affiche déjà, mais sans pouvoir exclure tes comptes de test.
        </p>
      )}

      {/* ---------------------------------------------------------- le site */}
      <Partie titre="Le site">
        <div className={`grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 ${PANNEAU_NUIT}`}>
          <Chiffre titre="visiteurs" valeur={String(site.visiteurs)} detail="une personne par jour">
            <Evolution actuel={site.visiteurs} precedent={site.precedent.visiteurs} reference={reference} />
          </Chiffre>
          <Chiffre titre="pages vues" valeur={String(site.pagesVues)}>
            <Evolution actuel={site.pagesVues} precedent={site.precedent.pagesVues} reference={reference} />
          </Chiffre>
          <Chiffre titre="pages par visite" valeur={pagesParVisite} detail="plus c'est haut, plus ils explorent" />
          <Chiffre titre="inscriptions" valeur={String(app.candidatures)}>
            <Evolution actuel={app.candidatures} precedent={app.precedent.candidatures} reference={reference} />
          </Chiffre>
        </div>

        <div className="mt-2 grid gap-2 lg:grid-cols-2">
          <div className="lg:col-span-2">
            <Bloc titre="Visiteurs, jour par jour">
              <BarresJours jours={site.parJour} jourActuel={stats.enCours ? stats.jourCompare : null} />
            </Bloc>
          </div>
          <Bloc titre="Sur quel appareil">
            <Anneau parts={site.appareils} titre="Appareils" />
          </Bloc>
          <Bloc titre="D'où ils viennent" sousTitre="Le site qui les a envoyés, à leur arrivée.">
            <ListeBarres parts={site.origines} unite="visiteurs" />
          </Bloc>
          <Bloc titre="Pages les plus vues">
            <ListeBarres parts={site.pages} unite="vues" />
          </Bloc>
          <Bloc titre="Idées votées" sousTitre="« Pas encore dans Compyo », sur la page Bêta. Une personne, un vote.">
            {site.votes.length === 0 ? (
              <p className="text-[17px] text-steel">Aucun vote ce mois-ci.</p>
            ) : (
              <ul className="grid gap-3 text-[17px]">
                {site.votes.map((v) => (
                  <li key={v.idee} className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <span className="min-w-0 break-words font-bold text-ink first-letter:uppercase">{v.idee.replace(/-/g, " ")}</span>
                    <span className="tabular-nums text-steel">
                      {v.oui} pour, {v.non} contre
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Bloc>
          <Bloc titre="Pays">
            <ListeBarres parts={avecPays(site.pays)} unite="visiteurs" vide="Indisponible en local, renseigné en production." />
          </Bloc>
          <Bloc titre="Navigateurs">
            <ListeBarres parts={site.navigateurs} unite="visiteurs" />
          </Bloc>
        </div>
      </Partie>

      {/* ----------------------------------------------------------- l'app */}
      <Partie titre="L'application" phrase="Tes comptes de test sont exclus de tous ces chiffres.">
        <div className={`grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4 ${PANNEAU_NUIT}`}>
          <Chiffre titre="artisans actifs" valeur={`${app.artisansActifs} / ${app.comptes}`} detail="au moins une action ce mois">
            <Evolution actuel={app.artisansActifs} precedent={app.precedent.artisansActifs} reference={reference} />
          </Chiffre>
          <Chiffre titre="nouveaux comptes" valeur={String(app.nouveauxComptes)} />
          <Chiffre
            titre="des comptes sont actifs"
            valeur={app.comptes > 0 ? `${Math.round((app.artisansActifs / app.comptes) * 100)} %` : "—"}
          />
          <Chiffre titre="à relancer" valeur={String(app.inactifs.length)} detail="rien depuis 14 jours ou plus" />
        </div>

        <div className="mt-2 grid gap-2 lg:grid-cols-2">
          {/* Ce qui demande un geste passe avant ce qui se regarde. */}
          <div className="lg:col-span-2">
            {app.inactifs.length === 0 ? (
              <Bloc titre="Personne à relancer">
                <p className="text-[17px] text-steel">Tout le monde a été actif récemment.</p>
              </Bloc>
            ) : (
              <section className={PANNEAU_PRET}>
                <h3 className="font-display text-[clamp(1.75rem,6vw,2.5rem)] font-extrabold leading-none">Passe-leur un coup de fil.</h3>
                <ul className="mt-5 grid gap-x-10 gap-y-3 text-[19px] sm:grid-cols-2">
                  {app.inactifs.map((c) => (
                    <li key={c.nom} className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <strong className="min-w-0 break-words">{c.nom}</strong>
                      <span className="text-steel">{c.jours === null ? "rien depuis plus de 90 jours" : `rien depuis ${c.jours} jours`}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <Bloc titre="De la visite au compte" sousTitre="Là où le pourcentage chute, c'est là qu'ils décrochent.">
            <Entonnoir etapes={app.acquisition} />
          </Bloc>
          <Bloc titre="Du compte au devis signé" sousTitre="Chaque étape, et la part de l'étape d'avant qui la franchit.">
            <Entonnoir etapes={app.activation} />
          </Bloc>
          <Bloc titre="Ce que les artisans utilisent" sousTitre="Classé par nombre d'artisans, pas par nombre d'actions.">
            {app.fonctionnalites.length === 0 ? (
              <p className="text-[17px] text-steel">Aucune action ce mois-ci pour l&apos;instant.</p>
            ) : (
              <ul className="space-y-4">
                {app.fonctionnalites.map((f) => (
                  <li key={f.nom} className="text-[17px]">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="min-w-0 break-words text-ink">{f.nom}</span>
                      <span className="tabular-nums text-steel">
                        <strong className="text-ink">
                          {f.artisans} / {app.comptes}
                        </strong>
                        , {f.actions} action{f.actions > 1 ? "s" : ""}
                      </span>
                    </div>
                    <div aria-hidden className="mt-1.5 h-4 overflow-hidden rounded-full bg-paper">
                      <div className="h-full rounded-full bg-envoi" style={{ width: `${app.comptes ? (f.artisans / app.comptes) * 100 : 0}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Bloc>
          <Bloc titre="Écrans les plus ouverts">
            <ListeBarres parts={app.ecrans} unite="ouvertures" vide="Pas encore de données." />
          </Bloc>
        </div>
      </Partie>

      {/* -------------------------------------------------------- réglages */}
      <Partie titre="Tes tests ne comptent pas">
        <div className="grid items-start gap-2 lg:grid-cols-2">
          <div className={CARTE_PLEINE}>
            <InterrupteurAppareil />
          </div>
          <Bloc titre="Comptes" sousTitre="Exclus un compte que tu as créé pour tester : il disparaît de toutes les statistiques de l'application.">
            <ul className="divide-y-[3px] divide-paper">
              {stats.comptes.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3 text-[18px]">
                  <span className={`min-w-0 break-words ${c.exclu ? "text-steel line-through" : "font-bold text-ink"}`}>{c.nom}</span>
                  <InterrupteurExclusion organisationId={c.id} exclu={c.exclu} verrouille={c.estAdmin} />
                </li>
              ))}
            </ul>
          </Bloc>
        </div>
      </Partie>

      <p className={`mt-10 max-w-3xl px-1 ${SECONDAIRE}`}>
        Visites mesurées sans cookie ni adresse IP conservée : un visiteur est compté une fois par jour, sans pouvoir être suivi d&apos;un jour à l&apos;autre. Les
        navigateurs qui demandent à ne pas être suivis ne sont pas comptés. Conservation : 13 mois.
      </p>
    </PageAdmin>
  );
}

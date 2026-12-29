"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TYPES_CHANTIER_METEO_SENSIBLES, type RisqueMeteoJour } from "@/lib/meteo";
import { FeuilleMessageClient } from "@/components/projet/FeuilleMessageClient";
import { IconeChevron, IconeCoche, IconePlus } from "@/components/projet/icones";
import {
  BOUTON_CLAIR,
  BOUTON_ICONE,
  BOUTON_TEXTE,
  CARTE,
  ETIQUETTE,
  FORME_ETIQUETTE,
  GROUPE,
  LIGNE,
  OUVRE,
  TITRE_CARTE,
} from "@/components/ui/recettes";
import { ActionsRendezVous } from "./ActionsRendezVous";
import { ChoisirChantier } from "./ChoisirChantier";
import { FeuillePlanifier, TracePlanifie, type ProjetAPlanifier } from "./FeuillePlanifier";
import type { EvenementAvecProjet } from "./actionsEvenement";
import {
  aujourdhuiCle,
  ajouterJours,
  cleParis,
  grouperParJour,
  jourEnLettres,
  libelleFenetre,
  numeroDuJour,
  quoiDuRendezVous,
  type CleJour,
} from "./semaine";
import { heure } from "@/lib/heure";

// ============================================================
// Le planning sur téléphone : la semaine en sept lignes (refonte 03/10,
// duel G, lot 2).
//
// Avant : une bande de sept jours, un jour choisi, la liste de ce jour-là.
// Pour savoir « où je vais cette semaine » ou « mardi est-il libre ? », il
// fallait ouvrir les jours un par un. Maintenant : sept jours glissants à
// partir d'aujourd'hui (heure de Paris), une ligne par rendez-vous, et tout
// tient sur un écran. Un jour sans rien dit « Rien de prévu » et propose un
// « + » ; un samedi et un dimanche vides se fondent en une ligne. Les
// flèches avancent de sept jours.
//
// La météo à risque reste sur la ligne : « Météo à risque », et « Prévenir
// le client » sous le texte. Pas de pourcentage : le résumé de la
// météo est un texte libre, la ligne n'en cite aucun chiffre.
//
// Pas de glisser-déposer : avec des gants, dans une liste qui défile, le
// lâcher est raté, et il n'a pas d'alternative accessible. Déplacer passe
// par la feuille d'un rendez-vous.
//
// Les props sont celles de l'ancienne version, pour que la page et le banc
// d'aperçu ne changent pas. `jours` : les sept jours à montrer (de minuit à
// minuit, heure de Paris) ; `offset` : de combien de fois sept jours on
// s'est éloigné d'aujourd'hui.
// ============================================================

function alerteMeteo(e: EvenementAvecProjet, meteo?: RisqueMeteoJour) {
  const type = e.demandes?.type_chantier;
  return !!meteo?.risque && !!type && TYPES_CHANTIER_METEO_SENSIBLES.includes(type);
}

const capitale = (m: string) => `${m[0].toUpperCase()}${m.slice(1)}`;

// « Bernard-Lefèvre » ne se coupe plus au trait d'union
// (trait d'union insécable, U+2011) ; le nom passe à la ligne entre les mots.
const sansCoupureAuTrait = (t: string) => t.replace(/-/g, "\u2011");

export function AgendaMobile({
  jours,
  evenements,
  meteoParJour,
  offset,
}: {
  jours: Date[];
  evenements: EvenementAvecProjet[];
  meteoParJour?: Record<string, RisqueMeteoJour>;
  /** De combien de fois sept jours on s'est éloigné d'aujourd'hui (0, -1, +1…). */
  offset: number;
}) {
  const cles = jours.map((j) => cleParis(j));
  const aujourdhui = aujourdhuiCle();
  const demain = ajouterJours(aujourdhui, 1);
  const groupes = grouperParJour(
    cles,
    evenements.filter((e) => e.statut !== "annule")
  );
  const [ouvert, setOuvert] = useState<EvenementAvecProjet | null>(null);
  const [aPrevenir, setAPrevenir] = useState<EvenementAvecProjet | null>(null);
  // Le « + » d'un jour vide : le chantier, puis « Planifier » déjà remplie
  // pour ce jour (components/planning/FeuillePlanifier.tsx).
  const router = useRouter();
  const [jourAPlanifier, setJourAPlanifier] = useState<CleJour | null>(null);
  const [projetChoisi, setProjetChoisi] = useState<ProjetAPlanifier | null>(null);
  const [trace, setTrace] = useState<string | null>(null);

  const meteoDe = (e: EvenementAvecProjet) => {
    const m = meteoParJour?.[cleParis(e.date_heure)];
    return alerteMeteo(e, m) ? m : undefined;
  };

  return (
    <div>
      {/* Les sept jours d'avant, les sept jours d'après, et le retour à aujourd'hui. */}
      <div className="-mx-2 flex items-center gap-1">
        <Link href={`/dashboard/planning?semaine=${offset - 1}`} aria-label="Les sept jours précédents" className={BOUTON_ICONE}>
          <IconeChevron className="h-5 w-5 rotate-180" />
        </Link>
        <p className="min-w-0 flex-1 text-center text-base font-semibold text-ink">
          {libelleFenetre(cles[0], cles[cles.length - 1])}
        </p>
        <Link href={`/dashboard/planning?semaine=${offset + 1}`} aria-label="Les sept jours suivants" className={BOUTON_ICONE}>
          <IconeChevron className="h-5 w-5" />
        </Link>
      </div>

      {offset !== 0 && (
        <Link href="/dashboard/planning" className={`-ml-3 mt-1 ${BOUTON_TEXTE}`}>
          Revenir à aujourd&apos;hui
        </Link>
      )}

      <TracePlanifie texte={trace} />

      <div className="mt-4 flex flex-col gap-8">
        {groupes.map((g) => {
          const premier = g.cles[0];
          const vide = g.evenements.length === 0;
          const estAujourdhui = g.cles.includes(aujourdhui);
          const fondu = g.cles.length === 2;
          const numero = fondu ? `${numeroDuJour(g.cles[0])}–${numeroDuJour(g.cles[1])}` : String(numeroDuJour(premier));
          const libelle = fondu
            ? `${jourEnLettres(g.cles[0])} et ${jourEnLettres(g.cles[1])}`
            : `${premier === aujourdhui ? "Aujourd'hui, " : ""}${jourEnLettres(premier)}`;
          // Le jour en toutes lettres : « Aujourd'hui · mardi 6 octobre ».
          const enLettres = capitale(jourEnLettres(premier).split(" ")[0]);
          const mot = fondu ? "Week-end" : premier === aujourdhui ? "Aujourd'hui" : premier === demain ? "Demain" : enLettres;

          if (vide && !estAujourdhui)
            return (
              <section key={premier} aria-label={libelle}>
                <LigneVide mot={mot} numero={numero} libelle={libelle} surPlanifier={() => setJourAPlanifier(g.cles[0])} />
              </section>
            );

          return (
            <section key={premier} aria-label={libelle}>
              <div className="flex items-baseline justify-between gap-3">
                <h2 className={TITRE_CARTE}>{mot === enLettres ? `${mot} ${numero}` : mot}</h2>
                {mot !== enLettres && <p className="shrink-0 text-base text-steel">{jourEnLettres(premier)}</p>}
              </div>
              {vide ? (
                <button
                  type="button"
                  onClick={() => setJourAPlanifier(g.cles[0])}
                  aria-label={`Planifier le ${libelle}`}
                  className={`mt-3 w-full justify-between text-left text-base ${LIGNE} ${CARTE} ${OUVRE}`}
                >
                  <span>
                    Libre. <span className="font-medium text-lien">Planifier un chantier</span>
                  </span>
                  <IconePlus className="h-5 w-5 text-lien" />
                </button>
              ) : (
                <ul className={`mt-3 ${GROUPE}`}>
                  {g.evenements.map((e) => (
                    <li key={e.id}>
                      <LigneRendezVous
                        evenement={e}
                        meteo={meteoDe(e)}
                        surOuvrir={() => setOuvert(e)}
                        surPrevenir={() => setAPrevenir(e)}
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {ouvert && <ActionsRendezVous evenement={ouvert} meteo={meteoDe(ouvert)} surFermer={() => setOuvert(null)} />}

      <ChoisirChantier
        jour={projetChoisi ? null : jourAPlanifier}
        surFermer={() => setJourAPlanifier(null)}
        surChoisir={setProjetChoisi}
      />
      <FeuillePlanifier
        projet={projetChoisi}
        jourInitial={jourAPlanifier}
        surFermer={() => {
          setProjetChoisi(null);
          setJourAPlanifier(null);
        }}
        surPlanifie={(t) => {
          setTrace(t);
          setProjetChoisi(null);
          setJourAPlanifier(null);
          router.refresh();
        }}
      />

      {aPrevenir?.demande_id && (
        <FeuilleMessageClient
          ouverte
          surFermer={() => setAPrevenir(null)}
          demandeId={aPrevenir.demande_id}
          meteo={{ dateRdv: aPrevenir.date_heure, resume: meteoDe(aPrevenir)?.resume ?? null }}
        />
      )}
    </div>
  );
}

/** Un jour sans rien : son nom, et un « + ». Toute la ligne est la cible. */
function LigneVide({ mot, numero, libelle, surPlanifier }: { mot: string; numero: string; libelle: string; surPlanifier: () => void }) {
  return (
    <button type="button" onClick={surPlanifier} aria-label={`Planifier le ${libelle}`} className={`-my-3 w-full text-left ${LIGNE} ${CARTE} ${OUVRE}`}>
      <span className="text-base font-semibold text-ink">
        {mot} <span className="tabular-nums">{numero}</span>
      </span>
      <span className="min-w-0 flex-1 text-base text-steel">Libre</span>
      <IconePlus className="h-5 w-5 shrink-0 text-lien" />
    </button>
  );
}

/** Un rendez-vous : l'heure, le client, le quoi, le où. Toute la
 *  ligne l'ouvre ; la météo à risque ajoute « Prévenir le client » dessous. */
function LigneRendezVous({
  evenement: e,
  meteo,
  surOuvrir,
  surPrevenir,
}: {
  evenement: EvenementAvecProjet;
  meteo?: RisqueMeteoJour;
  surOuvrir: () => void;
  surPrevenir: () => void;
}) {
  const fait = e.statut === "termine";
  const qui = e.demandes?.nom_client;
  const risque = !!meteo && !fait;
  // Le quoi, sans répéter le client que la ligne porte déjà.
  const quoi = qui ? quoiDuRendezVous(e.titre, qui) : e.type === "tache" ? "Rappel" : "Rendez-vous";
  const detail = [quoi, e.demandes?.adresse_client].filter(Boolean).join(" · ");

  return (
    <div data-ligne-meteo={risque || undefined}>
      <button type="button" onClick={surOuvrir} className={`flex w-full min-w-0 items-start gap-3 px-4 py-4 text-left sm:px-5 ${OUVRE}`}>
        <span className="w-16 shrink-0 whitespace-nowrap text-base font-semibold tabular-nums text-ink">{heure(e.date_heure)}</span>
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-2 break-words text-base font-semibold [hyphens:none] ${fait ? "text-steel line-through" : "text-ink"}`}>
            {sansCoupureAuTrait(qui ?? e.titre)}
          </span>
          {detail && <span className="mt-0.5 line-clamp-2 text-sm text-steel">{detail}</span>}
          {fait && (
            <span className="mt-1 flex items-center gap-1 text-sm font-medium text-succes">
              <IconeCoche className="h-4 w-4" /> Fait
            </span>
          )}
          {risque && <span className={`mt-1 ${FORME_ETIQUETTE} ${ETIQUETTE.attention}`}>Météo à risque</span>}
        </span>
        {!fait && <IconeChevron className="mt-0.5 h-5 w-5 shrink-0 text-steel" />}
      </button>
      {/* Deux cibles distinctes, jamais imbriquées. */}
      {risque && e.demande_id && (
        <div className="-mt-1 px-4 pb-4 pl-[5.75rem]">
          <button
            type="button"
            onClick={surPrevenir}
            aria-label={`Prévenir le client${qui ? ` ${qui}` : ""} : météo à risque`}
            className={BOUTON_CLAIR}
          >
            Prévenir le client
          </button>
        </div>
      )}
    </div>
  );
}

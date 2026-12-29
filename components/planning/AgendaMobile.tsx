"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TYPES_CHANTIER_METEO_SENSIBLES, type RisqueMeteoJour } from "@/lib/meteo";
import { FeuilleMessageClient } from "@/components/projet/FeuilleMessageClient";
import { IconeChevron, IconeCoche, IconePlus } from "@/components/projet/icones";
import { BOUTON_ICONE, BOUTON_PLEIN, BOUTON_TEXTE, FOCUS } from "@/components/ui/recettes";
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
// le client » en pastille creuse sous le texte (design v3, 24/10). Pas de pourcentage : le résumé de la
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

// Design v3 (25/10) : « Bernard-Lefèvre » ne se coupe plus au trait d'union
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
      <div className="flex items-center gap-1 rounded-full bg-surface p-1">
        <Link href={`/dashboard/planning?semaine=${offset - 1}`} aria-label="Les sept jours précédents" className={BOUTON_ICONE}>
          <IconeChevron className="h-6 w-6 rotate-180" />
        </Link>
        <p className="min-w-0 flex-1 text-center font-display text-[20px] font-bold leading-tight text-ink">
          {libelleFenetre(cles[0], cles[cles.length - 1])}
        </p>
        <Link href={`/dashboard/planning?semaine=${offset + 1}`} aria-label="Les sept jours suivants" className={BOUTON_ICONE}>
          <IconeChevron className="h-6 w-6" />
        </Link>
      </div>

      {offset !== 0 && (
        <Link href="/dashboard/planning" className={`mt-1 ${BOUTON_TEXTE}`}>
          Revenir à aujourd&apos;hui
        </Link>
      )}

      <TracePlanifie texte={trace} />

      <div className="mt-2 flex flex-col gap-2">
        {groupes.map((g, rang) => {
          const premier = g.cles[0];
          const vide = g.evenements.length === 0;
          const estAujourdhui = g.cles.includes(aujourdhui);
          const fondu = g.cles.length === 2;
          const numero = fondu ? `${numeroDuJour(g.cles[0])}–${numeroDuJour(g.cles[1])}` : String(numeroDuJour(premier));
          const libelle = fondu
            ? `${jourEnLettres(g.cles[0])} et ${jourEnLettres(g.cles[1])}`
            : `${premier === aujourdhui ? "Aujourd'hui, " : ""}${jourEnLettres(premier)}`;
          // 29/12 (« Le fil ») : le jour s'écrit en toutes lettres, en
          // affiche. Aujourd'hui est noir ; un jour libre, une ligne claire.
          const enLettres = capitale(jourEnLettres(premier).split(" ")[0]);
          const mot = fondu ? "Week-end" : premier === aujourdhui ? "Aujourd'hui" : premier === demain ? "Demain" : enLettres;

          if (vide && !estAujourdhui)
            return (
              <section key={premier} aria-label={libelle}>
                <LigneVide mot={mot} numero={numero} libelle={libelle} surPlanifier={() => setJourAPlanifier(g.cles[0])} />
              </section>
            );

          return (
            <section
              key={premier}
              aria-label={libelle}
              style={{ "--i": Math.min(rang, 4) } as React.CSSProperties}
              className={`arrive rounded-[28px] rounded-bl-[8px] p-2 ${estAujourdhui ? "sur-nuit bg-nuit text-white" : "sur-client bg-client text-ink"}`}
            >
              <div className="flex items-end justify-between gap-3 px-3 pb-4 pt-3">
                <h2 className="font-display text-[clamp(2.4rem,11.5vw,3.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em]">{mot}</h2>
                <p className="shrink-0 font-display text-[clamp(2.4rem,11.5vw,3.5rem)] font-extrabold leading-[0.88] tracking-[-0.05em] tabular-nums">{numero}</p>
              </div>
              {vide ? (
                <button
                  type="button"
                  onClick={() => setJourAPlanifier(g.cles[0])}
                  aria-label={`Planifier le ${libelle}`}
                  className={`flex min-h-16 w-full items-center justify-between gap-3 rounded-[22px] rounded-bl-[6px] bg-pret px-5 text-left font-display text-[20px] font-bold text-[#0e1512] ${FOCUS}`}
                >
                  Libre. Planifier un chantier
                  <IconePlus className="h-6 w-6" />
                </button>
              ) : (
                <ul className="flex min-w-0 flex-col gap-1.5">
                  {g.evenements.map((e) => (
                    <li key={e.id}>
                      <LigneRendezVous
                        evenement={e}
                        meteo={meteoDe(e)}
                        nuit={estAujourdhui}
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
    <button
      type="button"
      onClick={surPlanifier}
      aria-label={`Planifier le ${libelle}`}
      className={`flex min-h-16 w-full items-center gap-3 rounded-[28px] rounded-bl-[8px] pl-5 pr-3 text-left ring-[2.5px] ring-inset ring-client active:bg-ink/10 ${FOCUS}`}
    >
      <span className="font-display text-[24px] font-extrabold leading-none tracking-[-0.03em] text-ink">
        {mot} <span className="tabular-nums">{numero}</span>
      </span>
      <span className="min-w-0 flex-1 text-[17px] text-steel">Libre</span>
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-client text-ink">
        <IconePlus className="h-6 w-6" />
      </span>
    </button>
  );
}

/** Un rendez-vous : l'heure en grand, le client, le quoi, le où. Toute la
 *  bulle l'ouvre ; la météo à risque ajoute « Prévenir le client » dessous. */
function LigneRendezVous({
  evenement: e,
  meteo,
  nuit = false,
  surOuvrir,
  surPrevenir,
}: {
  evenement: EvenementAvecProjet;
  meteo?: RisqueMeteoJour;
  /** Posé sur le panneau noir d'aujourd'hui. */
  nuit?: boolean;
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
    <div data-ligne-meteo={risque || undefined} className={`overflow-hidden rounded-[22px] rounded-bl-[6px] ${fait ? "sur-vous bg-envoi text-white" : nuit ? "bg-paper-warm text-ink" : "bg-paper text-ink"}`}>
      <button
        type="button"
        onClick={surOuvrir}
        className="flex w-full min-w-0 items-start gap-3 px-4 py-4 text-left active:bg-ink/10 focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-inset focus-visible:ring-ink"
      >
        <span className="w-[5.4rem] shrink-0 whitespace-nowrap font-display text-[27px] font-extrabold leading-[0.95] tracking-[-0.05em] tabular-nums text-ink">
          {heure(e.date_heure)}
        </span>
        <span className="min-w-0 flex-1">
          <span className={`line-clamp-2 break-words font-display text-[22px] font-bold leading-[1.08] text-ink [hyphens:none] ${fait ? "line-through decoration-2" : ""}`}>
            {sansCoupureAuTrait(qui ?? e.titre)}
          </span>
          {detail && <span className="mt-1 line-clamp-2 text-[16px] leading-snug text-steel">{detail}</span>}
          {fait && <span className="mt-1 block font-display text-[17px] font-bold">Fait</span>}
          {risque && (
            <span className="mt-2 inline-flex items-center gap-2 rounded-full bg-pret px-3 py-1.5 font-display text-[16px] font-bold leading-none text-[#0e1512]">Météo à risque</span>
          )}
        </span>
        {fait ? (
          <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-envoi">
            <IconeCoche className="h-5 w-5" />
          </span>
        ) : (
          <IconeChevron className="mt-1 h-5 w-5 shrink-0 text-ink" />
        )}
      </button>
      {/* Deux cibles distinctes, jamais imbriquées. */}
      {risque && e.demande_id && (
        <div className="px-4 pb-4">
          <button
            type="button"
            onClick={surPrevenir}
            aria-label={`Prévenir le client${qui ? ` ${qui}` : ""} : météo à risque`}
            className={`w-full ${BOUTON_PLEIN}`}
          >
            Prévenir le client
          </button>
        </div>
      )}
    </div>
  );
}

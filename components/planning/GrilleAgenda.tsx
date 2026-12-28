"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { Priorite } from "@/types";
import {
  changerStatutEvenement,
  cleDateLocale,
  estMemeJour,
  supprimerEvenement,
  type EvenementAvecProjet,
} from "./actionsEvenement";
import { TYPES_CHANTIER_METEO_SENSIBLES, type RisqueMeteoJour } from "@/lib/meteo";
import { FeuilleMessageClient } from "@/components/projet/FeuilleMessageClient";
import { useChangerRendezVous } from "./ChangerRendezVous";
import { quoiDuRendezVous } from "./semaine";
import { heure as ecrireHeure, heureEnMots } from "@/lib/heure";

// Design v3 (24/10) : une ligne du menu d'un rendez-vous, 48 px, à l'encre.
const LIGNE_MENU =
  "flex min-h-12 w-full items-center px-5 text-left font-display text-[18px] font-bold text-ink motion-safe:transition-colors sm:hover:bg-ink sm:hover:text-paper disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink";

// Plage par défaut : couvre une journée de travail classique sans obliger
// à scroller pour un artisan qui n'a jamais de rendez-vous hors de ces
// heures. Mais un couvreur, un plombier ou un chauffagiste peut avoir une
// urgence à 22h ou un départ de chantier à 5h — un rendez-vous en dehors de
// 7h-20h ne doit jamais devenir invisible. Le bug remonté : un rendez-vous
// à minuit ne s'affichait pas du tout, positionné hors de la grille. La
// grille s'élargit donc automatiquement pour toujours inclure tous les
// événements de la semaine affichée, quelle que soit l'heure.
const HEURE_DEBUT_DEFAUT = 7;
const HEURE_FIN_DEFAUT = 20;
const HAUTEUR_HEURE = 64; // px

// 22/10 (panels) — des aplats rouge vif et vert, sans légende : « rouge,
// c'est en retard ? ». Des blocs teintés (trois couleurs bien distinctes,
// « Urgent » et « Important » se confondaient en orange), un filet à
// gauche, le texte à l'encre, et une légende au-dessus (LEGENDE).
const COULEUR_PRIORITE: Record<Priorite, string> = {
  // Teinte posée sur un fond opaque (dégradé d'une seule couleur au-dessus
  // de bg-surface) : les lignes des heures ne traversent plus les blocs.
  // Mêmes couleurs que le choix de priorité (FormulaireRdv).
  // 29/12 (« Le fil ») : des blocs pleins, le texte à l'encre ou en blanc.
  urgent: "sur-nuit bg-signal text-white",
  important: "sur-pret bg-pret text-ink",
  normal: "sur-nuit bg-nuit text-white",
};

// 25/10 : filet `contour` (gris-clair ne se voyait pas sur la surface).
const COULEUR_TACHE_SANS_PROJET = "bg-paper text-ink ring-[2.5px] ring-inset ring-ink";

// Design v3 (25/10) : la légende montre un bloc en miniature (la teinte ET
// le filet), pas un trait de 4 px où « Urgent » (signal) et « Important »
// (alerte-orange) se confondaient. Mêmes classes que COULEUR_PRIORITE.
const LEGENDE: { libelle: string; echantillon: string }[] = [
  { libelle: "Urgent", echantillon: COULEUR_PRIORITE.urgent },
  { libelle: "Important", echantillon: COULEUR_PRIORITE.important },
  { libelle: "Normal", echantillon: COULEUR_PRIORITE.normal },
  { libelle: "Sans projet", echantillon: COULEUR_TACHE_SANS_PROJET },
];

// Design v3 (25/10) : « Bernard-Lefèvre » ne se coupe plus au trait d'union
// (trait d'union insécable, U+2011) ; le nom passe à la ligne entre les mots.
const sansCoupureAuTrait = (t: string) => t.replace(/-/g, "\u2011");

function estPasse(jour: Date) {
  const debutAujourdhui = new Date();
  debutAujourdhui.setHours(0, 0, 0, 0);
  return jour.getTime() < debutAujourdhui.getTime();
}

// Audit pré-bêta (09/09), point 🟠 n°12 — un rendez-vous et une tâche au
// même horaire se superposaient totalement (chaque bloc en `left-1
// right-1`, pleine largeur), celui rendu en dernier dans le DOM (z-10 sur
// les deux) rendait l'autre injoignable au clic, sans jamais être
// "annulé". Algorithme de calendrier classique : regrouper les événements
// d'une même journée par "cluster" de chevauchement en chaîne (A
// chevauche B, B chevauche C → même cluster même si A et C, eux, ne se
// touchent pas directement), puis attribuer une colonne à chacun dans son
// cluster — largeur et position calculées à partir du nombre de colonnes
// du cluster, jamais de la journée entière (un cluster de 2 ne doit pas
// rétrécir un événement isolé ailleurs dans la même journée).
type PlacementEvenement = { colonne: number; totalColonnes: number };

function disposerEvenementsDuJour(evenements: EvenementAvecProjet[]): Map<string, PlacementEvenement> {
  const bornes = evenements
    .map((e) => {
      const debut = new Date(e.date_heure).getTime();
      return { id: e.id, debut, fin: debut + (e.duree_minutes ?? 30) * 60000 };
    })
    .sort((a, b) => a.debut - b.debut || a.fin - b.fin);

  const placements = new Map<string, PlacementEvenement>();
  let clusterActuel: typeof bornes = [];
  let finMaxCluster = -Infinity;

  function clorreCluster() {
    if (clusterActuel.length === 0) return;
    const finColonnes: number[] = [];
    const colonneParId = new Map<string, number>();
    for (const ev of clusterActuel) {
      let colonne = finColonnes.findIndex((fin) => fin <= ev.debut);
      if (colonne === -1) {
        colonne = finColonnes.length;
        finColonnes.push(ev.fin);
      } else {
        finColonnes[colonne] = ev.fin;
      }
      colonneParId.set(ev.id, colonne);
    }
    const totalColonnes = finColonnes.length;
    for (const ev of clusterActuel) {
      placements.set(ev.id, { colonne: colonneParId.get(ev.id)!, totalColonnes });
    }
    clusterActuel = [];
    finMaxCluster = -Infinity;
  }

  for (const ev of bornes) {
    if (clusterActuel.length > 0 && ev.debut >= finMaxCluster) {
      clorreCluster();
    }
    clusterActuel.push(ev);
    finMaxCluster = Math.max(finMaxCluster, ev.fin);
  }
  clorreCluster();

  return placements;
}

function BlocEvenement({
  evenement,
  heureDebut,
  nombreHeures,
  meteo,
  placement,
  alignMenuADroite,
}: {
  evenement: EvenementAvecProjet;
  heureDebut: number;
  nombreHeures: number;
  meteo?: RisqueMeteoJour;
  placement: PlacementEvenement;
  alignMenuADroite: boolean;
}) {
  const router = useRouter();
  const supabase = createClient();
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [messageOuvert, setMessageOuvert] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(false);
  // Refonte (03/10, duel G lot 1) — « Annuler » annulait en un clic, sans un
  // mot au client, et « Déplacer » n'existait pas ici : les deux passent
  // maintenant par la même question et le même message que sur le
  // téléphone (voir ChangerRendezVous.tsx).
  const changer = useChangerRendezVous(evenement, () => setMenuOuvert(false));

  const date = new Date(evenement.date_heure);
  // 13/10 — le nom du client en gras, comme sur le téléphone : le bloc ne
  // montrait que le titre (« Visite », « Pose ») sans dire chez qui.
  const qui = evenement.demandes?.nom_client?.trim() || null;
  const quoi = qui ? quoiDuRendezVous(evenement.titre, qui) : null;
  const minutesDepuisDebut = (date.getHours() - heureDebut) * 60 + date.getMinutes();
  const top = (minutesDepuisDebut / 60) * HAUTEUR_HEURE;
  // Même chasse que alignMenuADroite (10/09) : le menu contextuel ouvrait
  // toujours vers le BAS ("mt-1") — jusqu'à 6 actions possibles (météo,
  // ouvrir, modifier, terminé, annuler, supprimer), soit ~270px, qui peut
  // dépasser le bas de la grille visible pour un rendez-vous tard dans la
  // journée. On ouvre vers le haut à la place pour les 3 dernières heures
  // affichées, même geste de vérification que pour le bord droit.
  const alignMenuEnHaut = minutesDepuisDebut / 60 >= nombreHeures - 3;
  const dureeMin = evenement.duree_minutes ?? 30;
  // Audit pré-bêta (09/09), point 🟠 n°13 — un RDV de 15-25 min descendait à
  // ~22px de hauteur, bien sous les 44px recommandés (Apple/Google) pour
  // une cible tactile fiable au doigt, avec des gants, sur chantier. Le
  // bloc peut désormais visuellement déborder un peu sur le créneau
  // suivant pour un rendez-vous très court — préférable à un bloc
  // impossible à toucher précisément.
  // Audit "vérification systématique" (10/09) — trouvé par un agent de
  // recherche : aucun plafond ici (la validation à la saisie, ajoutée dans
  // app/dashboard/planning/nouveau/page.tsx, ne protège pas une valeur déjà
  // en base avant ce correctif, ni un futur chemin d'écriture qui la
  // contournerait). On plafonne la hauteur du bloc à l'espace RÉELLEMENT
  // disponible sous son point de départ dans la grille visible, plutôt
  // qu'à une valeur fixe — un rendez-vous démarrant tard dans la journée a
  // moins de marge qu'un qui démarre tôt.
  //
  // Relecture indépendante (10/09) — repéré à raison : le "Math.max(…, 44)"
  // ci-dessous replafonne l'espace disponible à 44px même quand il en
  // reste moins (un événement commençant dans les toutes dernières minutes
  // de la grille affichée). Ce n'est PAS un oubli : les deux contraintes
  // (jamais déborder / toujours au moins 44px, cible tactile) sont
  // mathématiquement incompatibles quand il reste moins de 44px sous le
  // point de départ — impossible de garantir les deux à la fois. Même
  // arbitrage déjà assumé juste au-dessus pour un rendez-vous très court
  // (déborde plutôt que d'être intouchable) : ici, le débordement résiduel
  // est borné à 44px maximum, dans le cas le plus rare possible (dernières
  // minutes de la grille), contre plusieurs centaines de px n'importe où
  // dans la journée avant ce correctif — net progrès, pas une élimination
  // totale du débordement.
  const hauteurMaxDisponible = Math.max(nombreHeures * HAUTEUR_HEURE - top, 62);
  const hauteur = Math.min(Math.max((dureeMin / 60) * HAUTEUR_HEURE, 62), hauteurMaxDisponible);

  const couleur = evenement.demandes?.priorite
    ? COULEUR_PRIORITE[evenement.demandes.priorite]
    : COULEUR_TACHE_SANS_PROJET;

  const typeChantier = evenement.demandes?.type_chantier;
  const alerteMeteo =
    !!meteo?.risque && !!typeChantier && TYPES_CHANTIER_METEO_SENSIBLES.includes(typeChantier);

  const termine = evenement.statut === "termine";
  // Audit Cycle 2 (Agent Artisan terrain) : le statut "annule" existe dans
  // le schéma et est déjà filtré partout (dashboard, résumé IA), mais rien
  // ne permettait de le poser depuis l'interface — seul "Supprimer" (perte
  // de trace) ou "Modifier" (confond report et annulation) existaient.
  const annule = evenement.statut === "annule";

  // 27/09 — les trois actions sont partagées avec l'agenda du téléphone
  // (voir actionsEvenement.ts).
  async function agir(action: () => Promise<boolean>) {
    setEnCours(true);
    setErreur(false);
    const ok = await action();
    setEnCours(false);
    if (!ok) {
      setErreur(true);
      return;
    }
    setMenuOuvert(false);
    router.refresh();
  }
  const basculerTermine = () => agir(() => changerStatutEvenement(supabase, evenement.id, termine ? "a_faire" : "termine"));
  function supprimer() {
    if (!window.confirm(`Supprimer "${evenement.titre}" ?`)) return;
    agir(() => supprimerEvenement(supabase, evenement.id));
  }

  const { colonne, totalColonnes } = placement;
  const style =
    totalColonnes > 1
      ? {
          top,
          left: `calc(${(100 / totalColonnes) * colonne}% + 2px)`,
          width: `calc(${100 / totalColonnes}% - 4px)`,
        }
      : { top };

  return (
    <div
      className={totalColonnes > 1 ? "absolute z-10" : "absolute left-1 right-1 z-10"}
      style={style}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          setMenuOuvert(!menuOuvert);
        }}
        style={{ height: hauteur }}
        // Design v3 (24/10) : 13 px (plus de 12), pas d'ombre au survol ni de
        // transition-all ; un anneau de focus clavier.
        // Design v3 (25/10) : un rendez-vous terminé ou annulé n'est plus
        // pâli par opacité (illisible) : teinte neutre, texte acier barré.
        className={`flex w-full items-start overflow-hidden rounded-[16px] rounded-bl-[5px] px-3 py-2 text-left text-[15px] leading-tight hover:brightness-90 focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-paper ${
          termine || annule ? "bg-client text-steel line-through" : couleur
        }`}
        title={
          alerteMeteo
            ? `⚠️ Météo à risque (${meteo?.resume}) — ${evenement.titre}`
            : [qui, evenement.titre].filter(Boolean).join(" · ")
        }
      >
        {/* En haut du bloc (un bouton centre son contenu : sur un chantier
            de huit heures, le texte flottait au milieu). */}
        <span className="block min-w-0">
          <span className="block font-display text-[19px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">{ecrireHeure(date)}</span>
          {/* Design v3 (24/10) : le mot en orange foncé plutôt qu'un émoji. */}
          {alerteMeteo && <span className="mt-1.5 inline-block rounded-full bg-pret px-2.5 py-1 font-display text-[14px] font-bold leading-none text-[#0e1512]">Météo</span>}
          <span className="mt-1 block break-words font-display text-[16px] font-bold leading-[1.1] [hyphens:none]">{sansCoupureAuTrait(qui ?? evenement.titre)}</span>
          {qui && quoi && quoi !== qui && hauteur >= 90 && <span className="mt-0.5 block leading-snug">{quoi}</span>}
        </span>
      </button>

      {menuOuvert && (
        <>
          {/* Fond transparent pour fermer le menu au clic ailleurs */}
          <div className="fixed inset-0 z-20" onClick={() => setMenuOuvert(false)} />
          {/* Sprint Robustesse (30/08) — la grille reste scrollable telle
              quelle (la refaire en liste empilée était trop risqué vu le
              positionnement absolu basé sur les heures, potentiel de
              régression visuelle élevé) mais ce menu contextuel, lui, est
              sans risque à agrandir : py-2 (~32px de haut) passe à min-h-11
              (44px, norme tactile Apple/Google) avec le texte centré
              verticalement via flex, pour absorber l'imprécision du doigt
              sur un écran de chantier. */}
          {/* Design v3 (24/10) : une carte posée en ombre-feuille, des lignes
              de 48 px séparées d'un filet, le texte à l'encre (plus d'encre
              pâlie à 80 %). */}
          <div
            className={`absolute z-30 w-72 overflow-hidden rounded-[26px] bg-paper py-2 ring-[3px] ring-ink ${
              alignMenuADroite ? "right-0" : "left-0"
            } ${alignMenuEnHaut ? "bottom-full mb-1" : "top-full mt-1"}`}
          >
            {/* 26/09 (lot D) — plus seulement la météo : la feuille « Message
                au client » propose retard, rappel, décalage… et le message
                météo en premier quand l'alerte est active. */}
            {evenement.demande_id && (
              <button
                onClick={() => {
                  setMenuOuvert(false);
                  setMessageOuvert(true);
                }}
                className={`${LIGNE_MENU} font-semibold`}
              >
                {alerteMeteo ? "Prévenir le client (météo)" : "Prévenir le client"}
              </button>
            )}
            {evenement.demande_id && (
              <button onClick={() => router.push(`/dashboard/demandes/${evenement.demande_id}`)} className={LIGNE_MENU}>
                Ouvrir le projet
              </button>
            )}
            {!annule && (
              <button
                onClick={() => {
                  setMenuOuvert(false);
                  changer.ouvrirDeplacer();
                }}
                className={LIGNE_MENU}
              >
                Déplacer
              </button>
            )}
            <button onClick={() => router.push(`/dashboard/planning/nouveau?eventId=${evenement.id}`)} className={LIGNE_MENU}>
              Modifier
            </button>
            <button onClick={basculerTermine} disabled={enCours || annule} className={LIGNE_MENU}>
              {termine ? "Marquer à faire" : "Marquer terminé"}
            </button>
            {!annule && (
              <button
                onClick={() => {
                  setMenuOuvert(false);
                  changer.ouvrirAnnuler();
                }}
                disabled={enCours}
                className={LIGNE_MENU}
              >
                Annuler ce rendez-vous
              </button>
            )}
            {/* Supprimer garde sa confirmation du navigateur (window.confirm). */}
            <button
              onClick={supprimer}
              disabled={enCours}
              className="flex min-h-12 w-full items-center px-5 text-left font-display text-[18px] font-bold text-signal-fonce motion-safe:transition-colors sm:hover:bg-signal-fond disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ink"
            >
              Supprimer
            </button>
            {erreur && (
              <p className="px-5 py-2.5 text-base font-bold text-signal-fonce">
                Échec de l&apos;action. Réessayez.
              </p>
            )}
          </div>
        </>
      )}

      {changer.feuilles}

      {evenement.demande_id && (
        <FeuilleMessageClient
          ouverte={messageOuvert}
          surFermer={() => setMessageOuvert(false)}
          demandeId={evenement.demande_id}
          meteo={alerteMeteo ? { dateRdv: evenement.date_heure, resume: meteo?.resume ?? null } : null}
        />
      )}
    </div>
  );
}

export function GrilleAgenda({
  jours,
  evenements,
  meteoParJour,
}: {
  jours: Date[];
  evenements: EvenementAvecProjet[];
  meteoParJour?: Record<string, RisqueMeteoJour>;
}) {
  // On élargit la plage par défaut si un événement tombe avant 7h ou après
  // 20h, pour ne jamais rendre un rendez-vous invisible (voir commentaire
  // plus haut). Le cas normal (rien d'inhabituel dans la semaine) garde la
  // plage compacte 7h-20h, sans scroll superflu.
  const heureDebut = Math.min(
    HEURE_DEBUT_DEFAUT,
    ...evenements.map((e) => new Date(e.date_heure).getHours())
  );
  const heureFin = Math.max(
    HEURE_FIN_DEFAUT,
    ...evenements.map((e) => new Date(e.date_heure).getHours())
  );
  const heures = Array.from(
    { length: heureFin - heureDebut + 1 },
    (_, i) => heureDebut + i
  );

  return (
    <>
    <ul aria-label="Légende des couleurs" className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-[16px] text-steel">
      {LEGENDE.map((l) => (
        <li key={l.libelle} className="inline-flex items-center gap-2">
          <span aria-hidden className={`h-5 w-7 rounded-[8px] rounded-bl-[3px] ${l.echantillon}`} />
          {l.libelle}
        </li>
      ))}
    </ul>
    {/* Design v3 (24/10) : la grille dans une carte (surface + ombre
        douce, sans contour), des filets en gris-clair. */}
    <div className="overflow-x-auto">
      <div className="min-w-[760px]">
        <div className="grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-1.5">
          <div />
          {jours.map((jour) => {
            const estAujourdhui = estMemeJour(jour, new Date());
            const passe = estPasse(jour);
            return (
              // 29/12 : le jour en affiche ; aujourd'hui, un panneau noir.
              <div
                key={jour.toISOString()}
                className={`rounded-[24px] rounded-bl-[7px] px-4 pb-4 pt-3 ${
                  estAujourdhui ? "sur-nuit bg-nuit text-white" : passe ? "bg-surface text-steel" : "bg-client text-ink"
                }`}
              >
                <p className="font-display text-[18px] font-bold first-letter:uppercase">
                  {jour.toLocaleDateString("fr-FR", { weekday: "long" })}
                </p>
                <p className="mt-1 font-display text-[clamp(2.5rem,4vw,4rem)] font-extrabold leading-[0.85] tracking-[-0.05em] tabular-nums">
                  {jour.getDate()}
                </p>
              </div>
            );
          })}
        </div>

        <div className="relative mt-1.5 grid grid-cols-[56px_repeat(7,minmax(0,1fr))] gap-1.5">
          <div>
            {heures.map((h) => (
              <div
                key={h}
                style={{ height: HAUTEUR_HEURE }}
                className="-translate-y-1 pr-1 text-right"
              >
                <span className="font-display text-[16px] font-bold tabular-nums text-steel">{heureEnMots(h, 0)}</span>
              </div>
            ))}
          </div>

          {jours.map((jour, indexJour) => {
            const evenementsJour = evenements.filter((e) => estMemeJour(new Date(e.date_heure), jour));
            const placements = disposerEvenementsDuJour(evenementsJour);
            // Trouvé pendant la chasse aux "frères" du bug CentreNotifications
            // (10/09) : le menu contextuel d'un bloc RDV (voir BlocEvenement,
            // menuOuvert) était toujours en flux normal ("relative"), donc
            // toujours ouvert vers la DROITE du bloc — invisible ou hors
            // écran pour un événement dans une des dernières colonnes du
            // planning (jeudi-dimanche selon la largeur de fenêtre). Pas
            // "toujours cassé" comme le bug notifications, juste pour les
            // colonnes proches du bord droit — ce qui explique qu'il soit
            // passé inaperçu. Les deux dernières colonnes ouvrent désormais
            // leur menu vers la gauche à la place (voir alignMenuADroite).
            const alignMenuADroite = indexJour >= jours.length - 2;
            return (
              <div
                key={jour.toISOString()}
                className="relative overflow-visible rounded-[24px] rounded-bl-[7px] bg-surface"
                style={{ height: HAUTEUR_HEURE * heures.length }}
              >
                {heures.map((h) => (
                  <div
                    key={h}
                    className="border-t-[3px] border-paper first:border-t-0"
                    style={{ height: HAUTEUR_HEURE }}
                  />
                ))}

                {evenementsJour.map((e) => (
                  <BlocEvenement
                    key={e.id}
                    evenement={e}
                    heureDebut={heureDebut}
                    nombreHeures={heures.length}
                    meteo={meteoParJour?.[cleDateLocale(jour)]}
                    placement={placements.get(e.id) ?? { colonne: 0, totalColonnes: 1 }}
                    alignMenuADroite={alignMenuADroite}
                  />
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
}

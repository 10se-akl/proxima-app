"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { EvenementPlanning, ImportanceNote, Note } from "@/types";
import type { Action, IdAction, ProchaineAction } from "./prochaineAction";
import { dateRdv } from "./prochaineAction";
import { IconeCalendrier, IconeChevron, IconeCoche, IconeCrayon, IconeMicro, IconePhoto } from "./icones";
import {
  BOUTON_CREUX,
  BOUTON_CREUX_LARGE,
  BOUTON_PLEIN_LARGE,
  BOUTON_TEXTE as RECETTE_BOUTON_TEXTE,
  BULLE,
  COMPTEUR,
  ERREUR,
  ETIQUETTE,
  FOCUS as RECETTE_FOCUS,
  FORME_ETIQUETTE,
  MONTANT,
  PANNEAU_CLIENT,
  PANNEAU_NOTE,
  PANNEAU_NUIT,
  PANNEAU_PRET,
  PANNEAU_VOUS,
  SECONDAIRE,
  TITRE_SECTION,
  TUILE_ACTION,
  TUILE_ACTION_PLEINE,
  BOUTON_CREUX_SURFACE,
} from "@/components/ui/recettes";
import { dateEtHeure } from "@/lib/heure";

// ============================================================
// Les blocs du « Point » (24/09) : Maintenant, À faire, À retenir, Dossier.
//
// Leur taille ne dépend pas de l'âge du chantier : une phrase et un
// bouton, les seules tâches encore ouvertes, un mémo court, deux ou trois
// lignes d'argent. Tout ce qui s'accumule avec le temps va dans le Carnet.
//
// Refonte (03/10, duel D lot 1) — le fichier passe sous les règles 3, 4, 9
// et 17 de docs/langage-interface.md : cinq tailles de texte au lieu de
// neuf, deux tons (encre et acier) au lieu des opacités, icônes en encre
// (le terracotta est réservé au « + » et au mot d'alerte), et plus aucune
// cible de 28 px (`min-h-0 py-1`) : tout ce qui se touche fait 48 px.
// ============================================================

const FORME_BLOC = "rounded-[28px] rounded-bl-[8px] p-5 sm:rounded-[36px] sm:rounded-bl-[8px] sm:p-7";

/** Le focus se voit, en encre (règle 18). Design v3 (24/10) : la recette
 *  commune (components/ui/recettes.ts), nom gardé pour les importateurs. */
export const FOCUS = RECETTE_FOCUS;
/** Bouton texte (règle 6) : la recette, centrée et désactivable. */
export const BOUTON_TEXTE = `${RECETTE_BOUTON_TEXTE} justify-center gap-2 disabled:opacity-60`;
/** Design v3 (24/10) : l'ancien « contour » est désormais le secondaire en
 *  creux, le seul style de bouton secondaire (nom gardé : PhotosProjet,
 *  NotesVocales, PropositionUrgence et la page du projet l'importent). */
export const BOUTON_CONTOUR = BOUTON_CREUX;
/** Le secondaire posé sur un fond déjà en creux ou teinté (encart,
 *  alerte) : en surface, pour rester visible. */
export const BOUTON_CREUX_SUR_TEINTE = BOUTON_CREUX_SURFACE;
/** Le panneau d'argent : neutre, le document en grand (29/12). */
const BLOC = `${FORME_BLOC} bg-surface`;
/** La couleur de « Maintenant » : jaune, Compyo a préparé ou prépare ; vert,
 *  c'est chez le client ; noir, le chantier tourne ; neutre, c'est fini. */
export type TonMaintenant = "pret" | "vous" | "nuit" | "client";
const PANNEAU_MAINTENANT: Record<TonMaintenant, string> = {
  pret: PANNEAU_PRET,
  vous: PANNEAU_VOUS,
  nuit: PANNEAU_NUIT,
  client: PANNEAU_CLIENT,
};

// Design v3 (24/10) : le titre de carte et son compteur gris, sans pastille.
function Titre({ children, compte, action }: { children: ReactNode; compte?: number; action?: ReactNode }) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3">
      <h2 className={`flex items-baseline gap-2 ${TITRE_SECTION}`}>
        {children}
        {compte !== undefined && compte > 0 && <span className={COMPTEUR}>{compte}</span>}
      </h2>
      {action}
    </div>
  );
}

function Roue({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return <span className={`${className} shrink-0 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin`} aria-hidden />;
}

// ------------------------------------------------------------ La bande

/** Refonte (03/10, duel D lot 2) — Photo · Dicter · Note, sous
 *  « Maintenant », à mi-hauteur de l'écran, sous le pouce : trois gestes
 *  directs au lieu de « [+] puis choisir ». Elle remplace le « + Ajouter »
 *  du Carnet et l'« Ajouter » d'À faire ; le [+] de la barre du bas reste
 *  « Ajouter » (décision du 26/09).
 *
 *  « Photo » est une étiquette du champ de l'appareil, posé hors des
 *  feuilles (voir PhotosProjet.tsx) : un appui ouvre l'appareil arrière.
 *  Sur un chantier en cours, c'est l'action la plus probable : elle est le
 *  bouton plein de l'écran (et « Maintenant » n'en a pas). */
export function BandeAjout({
  idChampPhoto,
  photoPleine,
  envoiPhotos,
  surDicter,
  surNote,
}: {
  idChampPhoto: string;
  photoPleine: boolean;
  envoiPhotos: boolean;
  surDicter: () => void;
  surNote: () => void;
}) {
  // Design v3 (24/10) : les trois gestes sont des tuiles d'action (icône
  // au-dessus, mot dessous), comme Appeler · Message · Itinéraire ; sur
  // ordinateur, icône et mot sur une ligne. « Photo » reste pleine sur un
  // chantier en cours : c'est alors le seul bouton plein de l'écran
  // (« Maintenant » n'en a pas).
  const disposition = "!min-h-[6.25rem] !text-[20px] sm:!min-h-[5.5rem] sm:flex-row sm:gap-3 sm:!text-[24px]";
  const tuile = `${TUILE_ACTION} ${disposition}`;
  // 25/10 — une vraie recette, plus de .replace() sur des classes.
  const tuilePleine = `${TUILE_ACTION_PLEINE} ${disposition}`;
  return (
    <div role="group" aria-label="Ajouter au projet" className="grid grid-cols-3 gap-2">
      <label
        htmlFor={idChampPhoto}
        role="button"
        tabIndex={0}
        aria-disabled={envoiPhotos}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          document.getElementById(idChampPhoto)?.click();
        }}
        className={`${photoPleine ? tuilePleine : tuile} cursor-pointer ${envoiPhotos ? "pointer-events-none opacity-60" : ""}`}
      >
        {envoiPhotos ? <Roue className="h-8 w-8" /> : <IconePhoto className="h-8 w-8" />}
        Photo
      </label>
      <button type="button" onClick={surDicter} className={tuile}>
        <IconeMicro className="h-8 w-8" />
        Dicter
      </button>
      <button type="button" onClick={surNote} className={tuile}>
        <IconeCrayon className="h-8 w-8" />
        Note
      </button>
    </div>
  );
}

// ------------------------------------------------------------ Maintenant

// Ce que fait l'IA, en une ligne, sous le bouton qui la lance : on sait
// qu'on relira avant que rien ne parte (règle 2 : une ligne suffit).
const CE_QUE_FAIT_L_IA: Partial<Record<IdAction, string>> = {
  generer_devis: "Vous relisez avant l'envoi.",
  mettre_a_jour_devis: "Vous relisez avant l'envoi.",
  relancer: "Vous relisez avant l'envoi.",
  analyser: "Vos notes, en quelques lignes.",
};

/** Le libellé d'une action. 06/10 — plus d'étincelle « IA » : le bouton
 *  dit ce qu'on obtient, pas comment. */
function LibelleAction({ libelle }: { libelle: string; ia?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      {/* 25/10 — un libellé de bouton passe à la ligne, jamais coupé. */}
      <span className="line-clamp-2 text-center">{libelle}</span>
    </span>
  );
}

/** Une action secondaire : en texte sous un bouton plein, en contour quand
 *  elle est seule. */
function BoutonAction({
  action,
  genre,
  chargement,
  surAction,
  className = "",
}: {
  action: Action;
  genre: "texte" | "contour";
  chargement?: boolean;
  surAction: (id: IdAction) => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => surAction(action.id)}
      disabled={chargement}
      className={`${genre === "texte" ? BOUTON_TEXTE : BOUTON_CONTOUR} ${className}`}
    >
      {chargement && <Roue />}
      <LibelleAction libelle={action.libelle} ia={action.ia} />
    </button>
  );
}

export function Maintenant({
  point,
  surAction,
  chargement,
  erreur,
  propositions,
  ton = "pret",
}: {
  ton?: TonMaintenant;
  point: ProchaineAction;
  surAction: (id: IdAction) => void;
  chargement: Partial<Record<IdAction, boolean>>;
  erreur: string | null;
  /** Ce que l'IA propose et qui attend une réponse (urgence, tâches). */
  propositions?: ReactNode;
}) {
  const { principale, secondaire, alerte } = point;
  return (
    <section aria-labelledby="titre-maintenant" className={`flex h-full flex-col justify-between gap-7 ${PANNEAU_MAINTENANT[ton]}`}>
      <div>
      <h2 id="titre-maintenant" className="font-display text-[21px] font-bold leading-none text-steel">
        Maintenant
      </h2>
      {/* Design v3 (24/10) : la phrase et son détail passent à la ligne
          plutôt que d'être coupés. */}
      <p className="mt-4 font-display text-[clamp(2.5rem,11.5vw,3.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-ink [text-wrap:balance]">{point.phrase}</p>
      {point.details.length > 0 && <p className="mt-3 text-[18px] leading-snug text-steel">{point.details.join(" · ")}</p>}
      </div>
      <div className="empty:hidden">

      {/* Refonte (03/10, duel D lot 3) — juste après une capture : « Bien
          reçu » en un appui, par SMS (plein) ou WhatsApp, au numéro du
          client ; le texte part dans la messagerie de l'artisan, qui
          envoie lui-même. */}
      {point.accuse && (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => surAction("accuse_sms")} className={BOUTON_PLEIN_LARGE}>
            SMS
          </button>
          <button type="button" onClick={() => surAction("accuse_whatsapp")} className={BOUTON_CREUX_LARGE}>
            WhatsApp
          </button>
        </div>
      )}

      {/* Au plus un bouton plein, sur toute la largeur et sous le pouce,
          et un bouton texte dessous (règle 5). Le reste est dans « … ». */}
      {(principale || secondaire) && (
        <div className={`${point.accuse ? "mt-2" : ""} flex flex-col gap-1`}>
          {principale && (
            <button
              type="button"
              onClick={() => surAction(principale.id)}
              disabled={chargement[principale.id]}
              className={BOUTON_PLEIN_LARGE}
            >
              {chargement[principale.id] && <Roue />}
              <LibelleAction libelle={principale.libelle} ia={principale.ia} />
            </button>
          )}
          {principale?.ia && CE_QUE_FAIT_L_IA[principale.id] && (
            <p className="pt-1.5 text-center text-[17px] text-steel">
              {CE_QUE_FAIT_L_IA[principale.id]}
            </p>
          )}
          {secondaire && (
            <BoutonAction
              action={secondaire}
              genre={principale || point.accuse ? "texte" : "contour"}
              chargement={chargement[secondaire.id]}
              surAction={surAction}
              className={principale || point.accuse ? "self-center" : "!min-h-16 w-full !rounded-[32px] !text-[21px]"}
            />
          )}
        </div>
      )}

      {/* Un point qui demande une décision : un point orange, une ligne, et
          son action en bouton texte. */}
      {alerte && (
        <div className="mt-5 border-t-[2.5px] border-gris-clair pt-4">
          <p className="font-display text-[19px] font-bold leading-snug text-ink">{alerte.texte}</p>
          <BoutonAction
            action={alerte.action}
            genre="texte"
            chargement={chargement[alerte.action.id]}
            surAction={surAction}
            className="-ml-3"
          />
        </div>
      )}

      <div aria-live="polite">
        {erreur && <p className={`mt-3 ${ERREUR}`}>{erreur}</p>}
      </div>
      {propositions}
      </div>
    </section>
  );
}

// ------------------------------------------------------------ À faire

const formatRappel = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short", day: "numeric", month: "short" });

// Le point d'importance, en tokens (règle 10 : aucun hexadécimal). Une
// tâche ordinaire n'a pas de point : seul ce qui presse se signale.
const POINT_IMPORTANCE: Partial<Record<ImportanceNote, string>> = {
  rouge: "bg-signal-fonce",
  orange: "bg-alerte-orange",
};

/** Une tâche : une bulle de papier cerclée, son grand rond à cocher. */
function LigneTache({ note, surCocher }: { note: Note; surCocher: () => void }) {
  const [ouverte, setOuverte] = useState(false);
  const enRetard = note.rappel_a ? new Date(note.rappel_a).getTime() < Date.now() : false;
  const point = POINT_IMPORTANCE[note.importance];
  const contenu = (
    <>
      <span className="flex min-w-0 items-center gap-2">
        {point && <span aria-hidden className={`h-3 w-3 shrink-0 rounded-full ${point}`} />}
        <span className="line-clamp-2 font-display text-[21px] font-bold leading-[1.1] text-ink">{note.titre}</span>
      </span>
      {note.rappel_a && (
        <span className="mt-1 block text-[16px] text-steel">
          {enRetard ? <span className="font-bold text-signal-fonce">Retard</span> : "Rappel"}
          {" · "}
          {dateEtHeure(note.rappel_a, formatRappel)}
        </span>
      )}
    </>
  );
  return (
    <li className={`${BULLE} rounded-br-[8px] bg-paper ring-[2.5px] ring-inset ring-ink`}>
      <div className="flex min-h-[5rem] items-center gap-2 pl-3 pr-5">
        <button
          type="button"
          onClick={surCocher}
          aria-label={`Fait : ${note.titre}`}
          className={`group grid h-14 w-14 shrink-0 place-items-center rounded-full ${FOCUS}`}
        >
          <span className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink text-transparent motion-safe:transition-colors group-active:border-envoi group-active:bg-envoi group-active:text-white sm:group-hover:border-envoi sm:group-hover:bg-envoi sm:group-hover:text-white">
            <IconeCoche className="h-5 w-5" />
          </span>
        </button>
        {note.description ? (
          <button
            type="button"
            onClick={() => setOuverte((v) => !v)}
            aria-expanded={ouverte}
            className={`flex min-h-16 min-w-0 flex-1 flex-col justify-center rounded-[18px] py-2 text-left ${FOCUS}`}
          >
            {contenu}
          </button>
        ) : (
          <div className="flex min-h-16 min-w-0 flex-1 flex-col justify-center py-2">{contenu}</div>
        )}
      </div>
      {ouverte && note.description && <p className={`whitespace-pre-line px-6 pb-5 ${SECONDAIRE}`}>{note.description}</p>}
    </li>
  );
}

export function AFaire({
  rdvAVenir,
  taches,
  surTerminer,
  aVerifier,
  proposition,
}: {
  rdvAVenir: EvenementPlanning[];
  taches: Note[];
  surTerminer: (id: string, terminee: boolean) => void;
  /** Avant le devis seulement : « À vérifier avant de chiffrer · N », une
   *  ligne qui ouvre la feuille (la demande, puis les trois listes). */
  aVerifier: { nombre: number; surOuvrir: () => void } | null;
  proposition?: ReactNode;
}) {
  // La dernière tâche cochée, le temps de pouvoir revenir en arrière : un
  // doigt qui glisse sur le téléphone ne doit rien faire disparaître.
  // Refonte (03/10) — règle 16 : la trace « Fait : … · Annuler » reste
  // jusqu'à ce qu'on coche autre chose ou qu'on quitte l'écran, sans
  // minuteur (6 s ne suffisaient pas à lire, avec des gants).
  const [cochee, setCochee] = useState<{ id: string; titre: string } | null>(null);
  const cocher = (note: Note) => {
    surTerminer(note.id, true);
    setCochee({ id: note.id, titre: note.titre });
  };
  const annuler = () => {
    if (!cochee) return;
    surTerminer(cochee.id, false);
    setCochee(null);
  };
  const total = rdvAVenir.length + taches.length;
  const nbConseils = aVerifier?.nombre ?? 0;

  // Refonte (03/10, duel D lot 2) — un bloc vide ne s'affiche pas (règle
  // 12), sur ordinateur non plus : son « Ajouter » est parti, on ajoute par
  // la bande Photo · Dicter · Note ou par le [+].
  if (total === 0 && nbConseils === 0 && !cochee && !proposition) return null;

  return (
    <section aria-label="À faire" className="mt-6 sm:mt-8">
      {(total > 0 || proposition || cochee) && (
        <div className="px-3">
          <Titre compte={total}>À faire</Titre>
        </div>
      )}

      {proposition}

      <ul className="mt-4 flex flex-col gap-2 empty:hidden">
        {rdvAVenir.map((r) => (
          <li key={r.id}>
            <Link
              href={`/dashboard/planning/nouveau?eventId=${r.id}`}
              className={`${BULLE} flex min-h-[5rem] items-center gap-4 rounded-bl-[8px] bg-surface px-5 py-3 active:bg-ink/15 sm:hover:bg-ink/10 ${FOCUS}`}
            >
              <IconeCalendrier className="h-7 w-7 shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block font-display text-[21px] font-bold leading-[1.1] text-ink">{r.titre}</span>
                <span className="mt-1 block text-[16px] text-steel">{dateRdv(r.date_heure)}</span>
              </span>
            </Link>
          </li>
        ))}
        {taches.map((n) => (
          <LigneTache key={n.id} note={n} surCocher={() => cocher(n)} />
        ))}
        {/* Greffe C (duel D, lot 3) — « Avant de chiffrer » tient en une
            ligne ; la feuille montre la demande puis les trois listes. Jaune :
            c'est Compyo qui l'a préparé. */}
        {aVerifier && nbConseils > 0 && (
          <li>
            <button
              type="button"
              onClick={aVerifier.surOuvrir}
              className={`sur-pret ${BULLE} flex min-h-[5rem] w-full items-center gap-3 rounded-bl-[8px] bg-pret px-5 py-3 text-left active:brightness-95 ${FOCUS}`}
            >
              <span className="min-w-0 flex-1 font-display text-[21px] font-bold leading-[1.1] text-ink">À vérifier avant de chiffrer</span>
              <span className="grid h-11 min-w-11 shrink-0 place-items-center rounded-full bg-ink px-3 font-display text-[19px] font-bold tabular-nums text-paper">{nbConseils}</span>
            </button>
          </li>
        )}
      </ul>

      <div aria-live="polite">
        {cochee && (
          <div className="sur-vous arrive mt-2 flex min-h-[4.5rem] items-center gap-3 rounded-[26px] rounded-br-[8px] bg-envoi py-2 pl-5 pr-2 text-white">
            <IconeCoche className="h-6 w-6 shrink-0" />
            <p className="line-clamp-2 min-w-0 flex-1 break-words py-1 font-display text-[19px] font-bold leading-tight">Fait : {cochee.titre}</p>
            <button type="button" onClick={annuler} className={`shrink-0 ${BOUTON_TEXTE}`}>
              Annuler
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** Une des trois listes « avant de chiffrer ». */
export function ListeConseils({ titre, lignes }: { titre: string; lignes: string[] }) {
  return (
    <div>
      <p className="font-display text-[22px] font-extrabold leading-tight text-ink">{titre}</p>
      <ul className="mt-3 flex flex-col gap-1.5 text-[17px] leading-snug text-ink">
        {lignes.map((l) => (
          <li key={l} className="rounded-[18px] rounded-bl-[5px] bg-surface px-4 py-3">{l}</li>
        ))}
      </ul>
    </div>
  );
}

// ------------------------------------------------------------ À retenir

function ajusterHauteur(el: HTMLTextAreaElement) {
  el.style.height = "auto";
  // scrollHeight ne compte pas les bordures : sans elles, la dernière
  // ligne serait rognée.
  el.style.height = `${Math.max(el.scrollHeight + el.offsetHeight - el.clientHeight, 72)}px`;
}

export function ARetenir({
  memo,
  surChangerMemo,
  surEnregistrerMemo,
  enregistre,
  erreur,
  focusAuMontage = false,
}: {
  memo: string;
  surChangerMemo: (v: string) => void;
  surEnregistrerMemo: () => void;
  enregistre: boolean;
  erreur: ReactNode;
  /** Ouvert par « … › Écrire à retenir » : le champ prend le focus. */
  focusAuMontage?: boolean;
}) {
  const zone = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focusAuMontage) zone.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Le mémo grandit avec son texte, sans barre de défilement. La hauteur
  // se recalcule aussi quand la colonne change de largeur et quand la
  // police finit de charger : le texte ne passe plus à la ligne au même
  // endroit.
  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    ajusterHauteur(el);
    let largeur = el.clientWidth;
    const obs = new ResizeObserver(() => {
      if (el.clientWidth === largeur) return;
      largeur = el.clientWidth;
      ajusterHauteur(el);
    });
    obs.observe(el);
    document.fonts?.ready.then(() => ajusterHauteur(el));
    return () => obs.disconnect();
  }, []);
  useEffect(() => {
    if (zone.current) ajusterHauteur(zone.current);
  }, [memo]);

  return (
    <section aria-label="À retenir" className={`${PANNEAU_NOTE} focus-within:ring-[5px]`}>
      {/* Un succès s'écrit en encre, à côté d'une coche verte (règle 10). */}
      <Titre
        action={
          enregistre ? (
            <span className="inline-flex items-center gap-1.5 text-[16px] text-steel" aria-live="polite">
              <IconeCoche className="h-5 w-5 text-succes" /> Enregistré
            </span>
          ) : undefined
        }
      >
        À retenir
      </Titre>
      <label className="mt-3 block">
        <span className="sr-only">À retenir sur ce chantier</span>
        <textarea
          ref={zone}
          value={memo}
          onChange={(e) => surChangerMemo(e.target.value)}
          onBlur={surEnregistrerMemo}
          rows={2}
          placeholder="Code du portail, mesures, choix du client…"
          // Design v3 (24/10) : un champ = surface et contour fin (on voit où taper).
          className="block w-full resize-none bg-transparent font-display text-[22px] font-medium leading-[1.3] text-ink placeholder:text-steel focus:outline-none"
        />
      </label>
      {erreur}

    </section>
  );
}

// ------------------------------------------------------------ Argent

/** Refonte (03/10, duel D lot 3) — le Dossier devient « Argent », le même
 *  mot que la 5e case (duel B) : la ligne du devis, puis la facturation
 *  entière (payée, avoir, CSV, acompte), sous l'ancre #facturation que
 *  visent « Facturer » et « Facturer un acompte ». Les photos sont dans le
 *  Carnet (« Photos · N »), le client dans « Infos du client ». Sans devis,
 *  le bloc ne s'affiche pas. */
export function Argent({
  devis,
  surOuvrirDevis,
  factures,
}: {
  devis: { numero: string; montant: string; detail: string; alerte: string | null };
  surOuvrirDevis: () => void;
  factures: ReactNode;
}) {
  return (
    <section id="facturation" aria-label="Argent" className={`${BLOC} scroll-mt-20`}>
      <Titre>Argent</Titre>
      {/* Le devis est un document que le client reçoit : une feuille blanche,
          son total en affiche. */}
      <button
        type="button"
        onClick={surOuvrirDevis}
        className={`panneau-lien mt-4 block w-full rounded-[24px] rounded-br-[7px] bg-paper px-5 pb-5 pt-4 text-left active:bg-ink/10 ${FOCUS}`}
      >
        <span className="flex items-center justify-between gap-3 font-display text-[19px] font-bold leading-tight text-ink">
          Devis {devis.numero}
          <IconeChevron className="h-6 w-6 shrink-0" />
        </span>
        <span className={`mt-2 block whitespace-nowrap text-[clamp(1.9rem,8.6vw,2.5rem)] leading-none tracking-[-0.045em] ${MONTANT}`}>{devis.montant}</span>
        {devis.alerte ? (
          <span className={`mt-3 ${FORME_ETIQUETTE} ${ETIQUETTE.attention} !whitespace-normal text-left`}>{devis.alerte}</span>
        ) : (
          devis.detail && <span className="mt-2 line-clamp-2 block text-[17px] text-steel">{devis.detail}</span>
        )}
      </button>
      {factures}
    </section>
  );
}

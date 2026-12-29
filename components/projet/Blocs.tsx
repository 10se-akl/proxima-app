"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { EvenementPlanning, ImportanceNote, Note } from "@/types";
import type { Action, IdAction, ProchaineAction } from "./prochaineAction";
import { dateRdv } from "./prochaineAction";
import { IconeCalendrier, IconeChevron, IconeCoche, IconeCrayon, IconeMicro, IconePhoto } from "./icones";
import {
  BOUTON_CLAIR,
  BOUTON_CLAIR_LARGE,
  BOUTON_PLEIN_LARGE,
  BOUTON_TEXTE as RECETTE_BOUTON_TEXTE,
  CARTE_PLEINE,
  CHAMP,
  COMPTEUR,
  CREUX,
  ERREUR,
  ETIQUETTE,
  FOCUS as RECETTE_FOCUS,
  FORME_ETIQUETTE,
  GROUPE,
  LIGNE,
  MONTANT,
  OUVRE,
  SECONDAIRE,
  SURTITRE,
  TITRE_CARTE,
  TITRE_SECTION,
  TUILE_ACTION,
} from "@/components/ui/recettes";
import { dateEtHeure } from "@/lib/heure";

// ============================================================
// Les blocs du « Point » (24/09) : Maintenant, À faire, À retenir, Dossier.
//
// Leur taille ne dépend pas de l'âge du chantier : une phrase et un
// bouton, les seules tâches encore ouvertes, un mémo court, deux ou trois
// lignes d'argent. Tout ce qui s'accumule avec le temps va dans le Carnet.
//
// ============================================================

/** Noms gardés pour les écrans qui les importent d'ici ; les recettes
 *  communes sont dans components/ui/recettes.ts. */
export const FOCUS = RECETTE_FOCUS;
export const BOUTON_TEXTE = RECETTE_BOUTON_TEXTE;
export const BOUTON_CONTOUR = BOUTON_CLAIR;
export const BOUTON_CREUX_SUR_TEINTE = BOUTON_CLAIR;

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
  return <span className={`${className} shrink-0 rounded-full border border-current border-t-transparent motion-safe:animate-spin`} aria-hidden />;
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
 *  Sur un chantier en cours, c'est l'action la plus probable : son mot est
 *  en bleu. */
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
  // Trois tuiles : icône au-dessus, mot dessous ; sur ordinateur, sur une ligne.
  const tuile = `${TUILE_ACTION} sm:min-h-14 sm:flex-row sm:gap-2.5 sm:text-base`;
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
        className={`${tuile} ${photoPleine ? "!text-lien" : ""} cursor-pointer ${envoiPhotos ? "pointer-events-none opacity-60" : ""}`}
      >
        {envoiPhotos ? <Roue className="h-5 w-5" /> : <IconePhoto className="h-5 w-5" />}
        Photo
      </label>
      <button type="button" onClick={surDicter} className={tuile}>
        <IconeMicro className="h-5 w-5" />
        Dicter
      </button>
      <button type="button" onClick={surNote} className={tuile}>
        <IconeCrayon className="h-5 w-5" />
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
}: {
  point: ProchaineAction;
  surAction: (id: IdAction) => void;
  chargement: Partial<Record<IdAction, boolean>>;
  erreur: string | null;
  /** Ce que l'IA propose et qui attend une réponse (urgence, tâches). */
  propositions?: ReactNode;
}) {
  const { principale, secondaire, alerte } = point;
  return (
    <section aria-labelledby="titre-maintenant" className={`flex h-full flex-col gap-5 ${CARTE_PLEINE}`}>
      <div>
        <h2 id="titre-maintenant" className={SURTITRE}>
          Maintenant
        </h2>
        <p className={`mt-1 [text-wrap:balance] ${TITRE_SECTION}`}>{point.phrase}</p>
        {point.details.length > 0 && <p className="mt-2 text-base text-steel">{point.details.join(" · ")}</p>}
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
          <button type="button" onClick={() => surAction("accuse_whatsapp")} className={BOUTON_CLAIR_LARGE}>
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
            <p className="pt-1 text-center text-sm text-steel">
              {CE_QUE_FAIT_L_IA[principale.id]}
            </p>
          )}
          {secondaire && (
            <BoutonAction
              action={secondaire}
              genre={principale || point.accuse ? "texte" : "contour"}
              chargement={chargement[secondaire.id]}
              surAction={surAction}
              className={principale || point.accuse ? "self-center" : "w-full"}
            />
          )}
        </div>
      )}

      {/* Un point qui demande une décision : une ligne, et son action. */}
      {alerte && (
        <div className="mt-5 border-t border-gris-clair pt-4">
          <p className="text-base font-medium text-ink">{alerte.texte}</p>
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

/** Une tâche : une ligne, son rond à cocher. */
function LigneTache({ note, surCocher }: { note: Note; surCocher: () => void }) {
  const [ouverte, setOuverte] = useState(false);
  const enRetard = note.rappel_a ? new Date(note.rappel_a).getTime() < Date.now() : false;
  const point = POINT_IMPORTANCE[note.importance];
  const contenu = (
    <>
      <span className="flex min-w-0 items-center gap-2">
        {point && <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${point}`} />}
        <span className="line-clamp-2 text-base font-medium text-ink">{note.titre}</span>
      </span>
      {note.rappel_a && (
        <span className="block text-sm text-steel">
          {enRetard ? <span className="font-medium text-signal-fonce">En retard</span> : "Rappel"}
          {" · "}
          {dateEtHeure(note.rappel_a, formatRappel)}
        </span>
      )}
    </>
  );
  return (
    <li>
      <div className="flex min-h-[4.25rem] items-center gap-1 pl-1.5 pr-4 sm:pl-2.5 sm:pr-5">
        <button
          type="button"
          onClick={surCocher}
          aria-label={`Fait : ${note.titre}`}
          className={`group grid h-12 w-12 shrink-0 place-items-center rounded-full ${FOCUS}`}
        >
          <span className="grid h-6 w-6 place-items-center rounded-full border border-contour text-transparent motion-safe:transition-colors group-active:border-succes group-active:text-succes sm:group-hover:border-succes sm:group-hover:text-succes">
            <IconeCoche className="h-4 w-4" />
          </span>
        </button>
        {note.description ? (
          <button
            type="button"
            onClick={() => setOuverte((v) => !v)}
            aria-expanded={ouverte}
            className={`flex min-h-14 min-w-0 flex-1 flex-col justify-center rounded-[10px] py-2 text-left ${FOCUS}`}
          >
            {contenu}
          </button>
        ) : (
          <div className="flex min-h-14 min-w-0 flex-1 flex-col justify-center py-2">{contenu}</div>
        )}
      </div>
      {ouverte && note.description && <p className={`whitespace-pre-line pb-4 pl-[3.625rem] pr-4 ${SECONDAIRE}`}>{note.description}</p>}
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
    <section aria-label="À faire" className="mt-8">
      {(total > 0 || proposition || cochee) && (
        <Titre compte={total}>À faire</Titre>
      )}

      {proposition}

      <ul className={`mt-4 empty:hidden ${GROUPE}`}>
        {rdvAVenir.map((r) => (
          <li key={r.id}>
            <Link
              href={`/dashboard/planning/nouveau?eventId=${r.id}`}
              className={`${LIGNE} ${OUVRE}`}
            >
              <IconeCalendrier className="h-6 w-6 shrink-0 text-steel" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 block text-base font-medium text-ink">{r.titre}</span>
                <span className="block text-sm text-steel">{dateRdv(r.date_heure)}</span>
              </span>
            </Link>
          </li>
        ))}
        {taches.map((n) => (
          <LigneTache key={n.id} note={n} surCocher={() => cocher(n)} />
        ))}
        {/* Greffe C (duel D, lot 3) — « Avant de chiffrer » tient en une
            ligne ; la feuille montre la demande puis les trois listes. */}
        {aVerifier && nbConseils > 0 && (
          <li>
            <button
              type="button"
              onClick={aVerifier.surOuvrir}
              className={`w-full text-left ${LIGNE} ${OUVRE}`}
            >
              <span className="min-w-0 flex-1 text-base font-medium text-ink">À vérifier avant de chiffrer</span>
              <span className={`shrink-0 ${COMPTEUR}`}>{nbConseils}</span>
              <IconeChevron className="h-5 w-5 shrink-0 text-steel" />
            </button>
          </li>
        )}
      </ul>

      <div aria-live="polite">
        {cochee && (
          <div className={`mt-2 flex min-h-14 items-center gap-3 py-1 pl-4 pr-1 ${CREUX}`}>
            <IconeCoche className="h-5 w-5 shrink-0 text-succes" />
            <p className="line-clamp-2 min-w-0 flex-1 break-words py-1 text-base">Fait : {cochee.titre}</p>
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
      <h3 className={TITRE_CARTE}>{titre}</h3>
      <ul className={`mt-3 text-base text-ink ${GROUPE}`}>
        {lignes.map((l) => (
          <li key={l} className="px-4 py-3">{l}</li>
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
    <section aria-label="À retenir" className={CARTE_PLEINE}>
      {/* Un succès s'écrit en encre, à côté d'une coche verte (règle 10). */}
      <Titre
        action={
          enregistre ? (
            <span className="inline-flex items-center gap-1.5 text-sm text-steel" aria-live="polite">
              <IconeCoche className="h-5 w-5 text-succes" /> Enregistré
            </span>
          ) : undefined
        }
      >
        À retenir
      </Titre>
      <label className="mt-4 block">
        <span className="sr-only">À retenir sur ce chantier</span>
        <textarea
          ref={zone}
          value={memo}
          onChange={(e) => surChangerMemo(e.target.value)}
          onBlur={surEnregistrerMemo}
          rows={2}
          placeholder="Code du portail, mesures, choix du client…"
          className={`block resize-none py-3 ${CHAMP}`}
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
    <section id="facturation" aria-label="Argent" className={`${CARTE_PLEINE} scroll-mt-20`}>
      <Titre>Argent</Titre>
      <button
        type="button"
        onClick={surOuvrirDevis}
        className={`mt-4 block w-full px-4 py-3.5 text-left ${CREUX} ${FOCUS}`}
      >
        <span className="flex items-center justify-between gap-3 text-base text-steel">
          Devis {devis.numero}
          <IconeChevron className="h-5 w-5 shrink-0" />
        </span>
        <span className={`mt-0.5 block whitespace-nowrap text-carte ${MONTANT}`}>{devis.montant}</span>
        {devis.alerte ? (
          <span className={`mt-1.5 ${FORME_ETIQUETTE} ${ETIQUETTE.attention} !whitespace-normal text-left`}>{devis.alerte}</span>
        ) : (
          devis.detail && <span className="mt-1 line-clamp-2 block text-sm text-steel">{devis.detail}</span>
        )}
      </button>
      {factures}
    </section>
  );
}

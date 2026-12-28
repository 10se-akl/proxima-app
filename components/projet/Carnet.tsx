"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  FILTRES,
  cleJour,
  filtrerCarnet,
  grouperParPeriode,
  normaliser,
  resumePeriode,
  type EntreeCarnet,
  type FiltreCarnet,
} from "./entreesCarnet";
import {
  IconeCalendrier,
  IconeChevron,
  IconeCoche,
  IconeCrayon,
  IconeDocument,
  IconeEuro,
  IconeLoupe,
  IconeMessage,
  IconeMicro,
  IconePhoto,
} from "./icones";
import { BOUTON_TEXTE, CHAMP, COMPTEUR, FOCUS, TITRE_SECTION, puce } from "@/components/ui/recettes";
import { heure as ecrireHeure } from "@/lib/heure";

// ============================================================
// Le Carnet (24/09) — voir entreesCarnet.ts pour la logique.
//
// Ce que l'artisan voit : la semaine en cours, dépliée ; chaque mois plus
// ancien replié en une seule ligne (« Juin · 8 notes vocales · 23
// photos »). Une recherche qui ignore les accents et surligne ce qu'elle
// trouve, et quatre filtres. Un chantier d'un an tient ainsi dans le même
// écran qu'un chantier d'une semaine.
//
// Refonte (03/10, duel D lot 3) — en tête, « Photos · 12 › » ouvre la
// feuille des photos (galerie, ✕) ; la demande du client est la plus
// ancienne entrée. Règles 3, 4, 9 et 17 : tailles, encre, 48 px.
// ============================================================



const formatJourSemaine = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", weekday: "short" });
const formatJourMois = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", day: "numeric", month: "short" });

function heure(iso: string) {
  return ecrireHeure(iso);
}

function quand(iso: string, maintenant: Date): string {
  const cle = cleJour(iso);
  const aujourdhui = cleJour(maintenant.toISOString());
  if (cle === aujourdhui) return heure(iso);
  const ecart = (Date.parse(aujourdhui) - Date.parse(cle)) / 86400000;
  if (ecart < 7) return `${formatJourSemaine.format(new Date(iso))} ${heure(iso)}`;
  const annee = cle.slice(0, 4) !== aujourdhui.slice(0, 4) ? ` ${cle.slice(0, 4)}` : "";
  return `${formatJourMois.format(new Date(iso))}${annee}`;
}

/** Surligne les mots cherchés, sans tenir compte des accents ni de la
 *  casse. La correspondance se fait caractère par caractère, pour que les
 *  positions trouvées dans le texte normalisé soient les mêmes que dans
 *  le texte d'origine. */
function surligner(texte: string, mots: string[]): ReactNode {
  if (mots.length === 0) return texte;
  const plat = [...texte].map((c) => {
    const n = normaliser(c);
    return n.length === 1 ? n : c.toLowerCase().slice(0, 1) || " ";
  });
  const marque = new Array(plat.length).fill(false);
  const chaine = plat.join("");
  for (const mot of mots) {
    let i = chaine.indexOf(mot);
    while (i !== -1) {
      for (let k = i; k < i + mot.length; k++) marque[k] = true;
      i = chaine.indexOf(mot, i + mot.length);
    }
  }
  const caracteres = [...texte];
  const morceaux: ReactNode[] = [];
  let debut = 0;
  for (let i = 1; i <= caracteres.length; i++) {
    if (i === caracteres.length || marque[i] !== marque[debut]) {
      const bout = caracteres.slice(debut, i).join("");
      morceaux.push(
        marque[debut] ? (
          <mark key={debut} className="rounded-sm bg-pret px-0.5 text-[#0e1512]">
            {bout}
          </mark>
        ) : (
          bout
        )
      );
      debut = i;
    }
  }
  return morceaux;
}

/** 29/12 (« Le fil ») — chaque entrée est une bulle, du côté et à la couleur
 *  de qui l'a faite : le client à gauche en gris, Compyo à gauche en jaune,
 *  vous à droite (vert quand ça part chez le client, papier cerclé pour vos
 *  notes et vos photos). Le reste (« Priorité changée ») est une ligne au
 *  milieu, sans bulle. */
type Voix = "client" | "pret" | "vous" | "note" | "milieu";
function voixDe(e: EntreeCarnet): Voix {
  if (e.type === "demande") return "client";
  if (e.type === "vocal" || e.type === "photos" || e.type === "fait") return "note";
  if (e.type === "rdv") return "milieu";
  switch (e.typeEvenement) {
    case "message_importe":
    case "devis_accepte":
    case "devis_refuse":
    case "facture_payee":
      return "client";
    case "analyse_ia":
    case "devis_genere":
      return "pret";
    case "devis_envoye":
    case "message_prepare":
    case "facture_creee":
    case "avoir_cree":
      return "vous";
    default:
      return "milieu";
  }
}
const BULLE_VOIX: Record<Exclude<Voix, "milieu">, string> = {
  client: "sur-client mr-auto rounded-bl-[7px] bg-client",
  pret: "sur-pret mr-auto rounded-bl-[7px] bg-pret",
  vous: "sur-vous ml-auto rounded-br-[7px] bg-envoi",
  note: "ml-auto rounded-br-[7px] bg-paper ring-[2.5px] ring-inset ring-ink",
};

function IconeEntree({ e }: { e: EntreeCarnet }) {
  const c = "h-6 w-6 shrink-0";
  if (e.type === "vocal") return <IconeMicro className={c} />;
  if (e.type === "photos") return <IconePhoto className={c} />;
  if (e.type === "fait") return <IconeCoche className={c} />;
  if (e.type === "rdv") return <IconeCalendrier className={c} />;
  if (e.type === "demande") return <IconeMessage className={c} />;
  const t = e.typeEvenement ?? "";
  if (t.startsWith("devis") || t === "analyse_ia") return <IconeDocument className={c} />;
  if (t === "message_prepare" || t === "message_importe") return <IconeMessage className={c} />;
  if (t.startsWith("facture") || t === "avoir_cree") return <IconeEuro className={c} />;
  return null;
}

const LONGUEUR_APERCU = 180;

function Entree({
  e,
  mots,
  maintenant,
  urlsPhotos,
  surOuvrirPhoto,
}: {
  e: EntreeCarnet;
  mots: string[];
  maintenant: Date;
  urlsPhotos: Record<string, string>;
  surOuvrirPhoto: (chemins: string[], index: number) => void;
}) {
  const [deplie, setDeplie] = useState(false);
  const long = (e.texte?.length ?? 0) + (e.complement?.texte.length ?? 0) > LONGUEUR_APERCU;
  // Une recherche qui trouve un mot au milieu d'une longue note la montre
  // en entier : sinon, le mot trouvé serait caché derrière « Lire la suite ».
  const complet = deplie || !long || mots.length > 0;

  const voix = voixDe(e);
  const titre = e.auteur ? (
    <>
      {surligner(e.auteur, mots)}
      {" · "}
      {surligner(e.titre.charAt(0).toLowerCase() + e.titre.slice(1), mots)}
    </>
  ) : (
    surligner(e.titre, mots)
  );
  const date = (
    <time dateTime={e.date} className="shrink-0 whitespace-nowrap text-[16px] tabular-nums text-steel">
      {quand(e.date, maintenant)}
    </time>
  );

  // Un petit fait de la vie du projet : au milieu, sans bulle.
  if (voix === "milieu") {
    return (
      <li className="mx-auto max-w-[34rem] px-4 py-1.5 text-center text-[16px] leading-snug text-steel">
        <span className="font-bold text-ink">{titre}</span> · {date}
        {e.texte && <span className="mt-0.5 line-clamp-3 block whitespace-pre-line">{surligner(e.texte, mots)}</span>}
      </li>
    );
  }

  return (
    <li className={`w-fit min-w-[min(17rem,88%)] max-w-[90%] rounded-[26px] px-5 py-4 text-ink sm:max-w-[80%] ${BULLE_VOIX[voix]}`}>
      <div className="flex items-center gap-2.5">
        <IconeEntree e={e} />
        <p className="min-w-0 flex-1 font-display text-[20px] font-bold leading-[1.1]">{titre}</p>
        {date}
      </div>

      {e.texte && (
        <p className={`mt-2 whitespace-pre-line text-[18px] leading-[1.4] ${complet ? "" : "line-clamp-3"}`}>{surligner(e.texte, mots)}</p>
      )}
      {e.complement && complet && (
        <div className="sur-pret mt-3 rounded-[18px] rounded-bl-[5px] bg-pret px-4 py-3 text-ink">
          <p className="font-display text-[17px] font-bold leading-tight">{e.complement.titre}</p>
          <p className="mt-1 whitespace-pre-line text-[17px] leading-[1.4]">{surligner(e.complement.texte, mots)}</p>
        </div>
      )}
      {long && mots.length === 0 && (
        <button type="button" onClick={() => setDeplie((v) => !v)} className={`-ml-3 mt-1 ${BOUTON_TEXTE}`}>
          {deplie ? "Réduire" : "Lire la suite"}
        </button>
      )}

      {e.photos && e.photos.length > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {e.photos.slice(0, e.photos.length > 6 ? 5 : 6).map((chemin, i) => (
            <button
              key={chemin}
              type="button"
              onClick={() => surOuvrirPhoto(e.photos!, i)}
              aria-label={`Voir la photo ${i + 1} sur ${e.photos!.length}`}
              className={`aspect-square min-w-16 overflow-hidden rounded-[16px] bg-paper-warm active:opacity-80 sm:w-28 ${FOCUS}`}
            >
              {urlsPhotos[chemin] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urlsPhotos[chemin]} alt="" loading="lazy" className="h-full w-full object-cover" />
              ) : null}
            </button>
          ))}
          {e.photos.length > 6 && (
            <button
              type="button"
              onClick={() => surOuvrirPhoto(e.photos!, 5)}
              className={`grid aspect-square min-w-16 place-items-center rounded-[16px] bg-ink font-display text-[24px] font-bold tabular-nums text-paper sm:w-28 ${FOCUS}`}
            >
              +{e.photos.length - 5}
            </button>
          )}
        </div>
      )}
    </li>
  );
}

export const ID_RECHERCHE_CARNET = "recherche-carnet";

/** 08/10 (passe de finition) — en dessous, la recherche et les filtres
 *  n'apparaissent pas : cinq entrées se lisent d'un coup d'œil. C'est aussi
 *  le seuil de la loupe de l'en-tête (VueProjet). */
export const SEUIL_RECHERCHE_CARNET = 6;

export function Carnet({
  entrees,
  urlsPhotos,
  surOuvrirPhoto,
  maintenant,
  photos,
}: {
  entrees: EntreeCarnet[];
  urlsPhotos: Record<string, string>;
  surOuvrirPhoto: (chemins: string[], index: number) => void;
  maintenant: Date;
  /** La ligne « Photos · N › », qui ouvre la feuille des photos. */
  photos?: { nombre: number; vignettes: string[]; surOuvrir: () => void };
}) {
  const [recherche, setRecherche] = useState("");
  const [choixFiltre, setFiltre] = useState<FiltreCarnet>("tout");

  // « Photos » compte les photos, pas les envois : le même nombre que la
  // ligne « Photos · N ».
  const compte = (f: FiltreCarnet) => {
    const liste = filtrerCarnet(entrees, f, "");
    return f === "photos" ? liste.reduce((n, e) => n + (e.photos?.length ?? 0), 0) : liste.length;
  };
  // Un filtre vide ne s'affiche pas ; « Photos » non plus quand la ligne
  // « Photos · N », juste au-dessus, les montre déjà. Un filtre ou une
  // recherche qui n'est plus à l'écran ne s'applique plus.
  const avecRecherche = entrees.length >= SEUIL_RECHERCHE_CARNET;
  const filtres = FILTRES.map((f) => ({ ...f, n: compte(f.cle) })).filter(
    (f) => f.cle === "tout" || (f.n > 0 && !(f.cle === "photos" && photos && photos.nombre > 0))
  );
  const avecFiltres = avecRecherche && filtres.length > 2;
  const filtre = avecFiltres && filtres.some((f) => f.cle === choixFiltre) ? choixFiltre : "tout";
  const texteCherche = avecRecherche ? recherche : "";

  const visibles = useMemo(() => filtrerCarnet(entrees, filtre, texteCherche), [entrees, filtre, texteCherche]);
  const periodes = useMemo(() => grouperParPeriode(visibles, maintenant), [visibles, maintenant]);
  const mots = useMemo(() => normaliser(texteCherche).split(/\s+/).filter(Boolean), [texteCherche]);

  // 27/09 — Demande d'Axel : tout replié à l'ouverture, pour que la fiche
  // reste propre ; chaque période s'ouvre d'un appui et montre son
  // résumé (« 3 notes vocales · 12 photos ») en attendant. Exceptions : ce
  // qu'on vient d'ajouter (note dictée, photos) s'ouvre, pour qu'on le
  // voie arriver ; et (refonte 03/10, duel D) un projet neuf, qui n'a
  // qu'une période, la montre ouverte.
  const [ouvertes, setOuvertes] = useState<Set<string>>(() => {
    const toutes = grouperParPeriode(entrees, maintenant);
    // 29/12 : la plus récente s'ouvre aussi quand elle est courte (quatre
    // bulles au plus) : on voit la conversation sans rien ouvrir, et la
    // fiche reste propre.
    const premiere = toutes[0];
    return new Set(premiere && (toutes.length === 1 || premiere.entrees.length <= 4) ? [premiere.cle] : []);
  });
  const nbAuDepart = useRef(entrees.length);
  useEffect(() => {
    if (entrees.length <= nbAuDepart.current) return;
    nbAuDepart.current = entrees.length;
    const premiere = grouperParPeriode(entrees, maintenant)[0];
    if (premiere) setOuvertes((o) => (o.has(premiere.cle) ? o : new Set(o).add(premiere.cle)));
  }, [entrees, maintenant]);

  const cherche = mots.length > 0;

  const basculer = (cle: string) =>
    setOuvertes((o) => {
      const n = new Set(o);
      if (n.has(cle)) n.delete(cle);
      else n.add(cle);
      return n;
    });

  return (
    // 29/12 (« Le fil ») : plus de carte. Les photos en grand, puis la
    // conversation du projet, du plus récent au plus ancien.
    <section aria-labelledby="titre-carnet">
      <h2 id="titre-carnet" className={`flex items-baseline gap-2 px-3 ${TITRE_SECTION}`}>
        Carnet
        <span className={COMPTEUR}>{entrees.length}</span>
      </h2>

      {/* 22/10 (panel) — les quatre dernières photos en vraies vignettes, la
          dernière case dit combien il en reste ; un appui ouvre toutes les
          photos. 29/12 : en mosaïque, la plus récente en grand. */}
      {photos && photos.nombre > 0 && (
        <button
          type="button"
          onClick={photos.surOuvrir}
          aria-label={photos.nombre > 1 ? `Voir les ${photos.nombre} photos` : "Voir la photo"}
          className={`panneau-lien relative mt-4 block w-full overflow-hidden rounded-[28px] rounded-br-[8px] bg-surface text-left ${FOCUS}`}
        >
          {photos.vignettes.length > 0 && (
            <span className={`grid gap-1 ${photos.vignettes.length > 1 ? "aspect-[4/3] grid-cols-[2fr_1fr] sm:aspect-[2/1]" : "aspect-[16/9]"}`} aria-hidden>
              {photos.vignettes.slice(0, 4).map((u, i, toutes) => (
                <span
                  key={u}
                  className="relative block overflow-hidden bg-paper-warm"
                  style={i === 0 && toutes.length > 1 ? { gridRow: `span ${toutes.length - 1}` } : undefined}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
                </span>
              ))}
            </span>
          )}
          <span
            className={`flex min-h-12 w-fit items-center gap-2 rounded-full bg-paper px-5 font-display text-[19px] font-bold text-ink ${
              photos.vignettes.length > 0 ? "absolute bottom-3 left-3" : "m-3"
            }`}
          >
            <IconePhoto className="h-6 w-6 shrink-0" />
            {photos.nombre > 1 ? `${photos.nombre} photos` : "1 photo"}
          </span>
        </button>
      )}

      {avecRecherche && (
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative block flex-1">
            <span className="sr-only">Chercher dans le carnet</span>
            <IconeLoupe className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-steel" />
            <input
              id={ID_RECHERCHE_CARNET}
              type="search"
              value={recherche}
              onChange={(ev) => setRecherche(ev.target.value)}
              placeholder="Chercher dans le carnet"
              className={`${CHAMP} !rounded-full pl-[3.25rem]`}
            />
          </label>
          {avecFiltres && (
            <div role="group" aria-label="Filtrer le carnet" className="-mx-1 flex gap-2 overflow-x-auto px-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {filtres.map((f) => {
                const actif = filtre === f.cle;
                return (
                  <button
                    key={f.cle}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setFiltre(f.cle)}
                    className={`${puce(actif)} !min-h-[3.5rem]`}
                  >
                    {f.libelle}
                    <span className={`ml-1.5 font-normal tabular-nums ${actif ? "text-paper" : "text-steel"}`}>{f.n}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="mt-4">
        {entrees.length === 0 && <p className="py-4 text-base text-steel">Rien encore.</p>}
        {entrees.length > 0 && visibles.length === 0 && (
          <p className="break-words py-6 text-center text-base text-steel">Rien ne correspond{cherche ? ` à « ${recherche.trim()} »` : ""}.</p>
        )}

        {periodes.map((p) => {
          const ouverte = cherche || ouvertes.has(p.cle);
          return (
            <div key={p.cle} className="mt-2">
              <button
                type="button"
                onClick={() => basculer(p.cle)}
                aria-expanded={ouverte}
                disabled={cherche}
                className={`flex min-h-[4.5rem] w-full items-center gap-3 rounded-[26px] px-5 py-3 text-left focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ink ${
                  ouverte ? "" : "bg-surface active:bg-ink/15 sm:hover:bg-ink/10"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[21px] font-bold leading-tight text-ink">{p.libelle}</span>
                  <span className="mt-0.5 line-clamp-2 block text-[16px] text-steel">
                    {ouverte ? `${p.entrees.length} entrée${p.entrees.length > 1 ? "s" : ""}` : resumePeriode(p.entrees)}
                  </span>
                </span>
                <IconeChevron className={`h-6 w-6 shrink-0 text-ink motion-safe:transition-transform ${ouverte ? "-rotate-90" : "rotate-90"} ${cherche ? "opacity-0" : ""}`} />
              </button>
              {ouverte && (
                <ol className="mt-1 flex flex-col gap-2 pb-5">
                  {p.entrees.map((e) => (
                    <Entree key={e.id} e={e} mots={mots} maintenant={maintenant} urlsPhotos={urlsPhotos} surOuvrirPhoto={surOuvrirPhoto} />
                  ))}
                </ol>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { revenir, useLibelleRetour } from "@/components/navigation/LienPrecedent";
import type { Priorite, StatutProjet } from "@/types";
import { IconeLieu, IconeLoupe, IconeMessage, IconePoints, IconeRetour, IconeTelephone } from "./icones";
import { Feuille } from "./Feuille";
import { Priorite as MarquePriorite } from "@/components/ui/Priorite";
import {
  BOUTON_ICONE,
  FOCUS,
  GROUPE,
  LIBELLE,
  PANNEAU_CLIENT,
  TUILE_ACTION,
  puce,
} from "@/components/ui/recettes";

// ============================================================
// L'en-tête de la fiche projet (24/09).
//
// Qui, quoi, où — et les deux gestes qu'on fait le plus depuis un
// chantier : appeler le client, lancer l'itinéraire. Tout le reste des
// actions « rares » (priorité, visite, infos, clôture…) vit dans le menu
// « … », au lieu d'une rangée de boutons et de liens de même poids.
//
// Refonte (03/10, duel D lot 1) — règles 3, 4, 9 et 17 de
// docs/langage-interface.md : le nom en 30 px, sans pastille de couleur
// (l'avatar et ses teintes hors palette partent) ; « Urgent » s'écrit en
// mot, en couleur d'alerte ; les icônes sont en encre (il y en avait
// trois en terracotta) ; chaque entrée du menu fait 48 px.
// ============================================================



const ETAPES: { libelle: string; statuts: StatutProjet[] }[] = [
  { libelle: "Demande", statuts: ["nouveau", "analyse"] },
  { libelle: "Devis", statuts: ["devis_genere", "devis_envoye"] },
  { libelle: "Signé", statuts: ["accepte"] },
  { libelle: "Chantier", statuts: ["en_cours"] },
  { libelle: "Terminé", statuts: ["termine"] },
];

export type EntreeMenu =
  | { type: "action"; libelle: string; surChoisir: () => void; attention?: boolean; desactive?: boolean }
  | { type: "lien"; libelle: string; href: string }
  | { type: "priorite"; valeur: Priorite; surChoisir: (p: Priorite) => void }
  | { type: "separateur" };

/** Les entrées du menu, coupées en groupes aux séparateurs. */
function grouper(entrees: EntreeMenu[]): Exclude<EntreeMenu, { type: "separateur" }>[][] {
  const groupes: Exclude<EntreeMenu, { type: "separateur" }>[][] = [[]];
  for (const e of entrees) {
    if (e.type === "separateur") {
      if (groupes[groupes.length - 1].length > 0) groupes.push([]);
    } else if (e.type === "priorite") {
      // 25/10 — la priorité forme toujours son propre groupe, pour garder
      // son libellé visible « Priorité » (elle était mêlée à « Modifier les
      // infos du client » et perdait son titre).
      if (groupes[groupes.length - 1].length > 0) groupes.push([]);
      groupes[groupes.length - 1].push(e);
      groupes.push([]);
    } else groupes[groupes.length - 1].push(e);
  }
  return groupes.filter((g) => g.length > 0);
}

/** Design v3 (24/10) — le menu « … » devient une feuille du bas, au
 *  pouce (docs/design-v3.md, « Restes à faire ») : mêmes entrées, même
 *  ordre, mêmes actions (EntreeMenu ne change pas). La priorité en trois
 *  pastilles, les actions en lignes de 52 px groupées sur une carte, la
 *  clôture seule en bas, en orange. La feuille gère l'Échap, le focus et le
 *  geste retour ; choisir referme la feuille puis lance l'action (une autre
 *  feuille peut s'ouvrir dans le même geste, voir lib/retourFeuilles.ts). */
function Menu({ entrees }: { entrees: EntreeMenu[] }) {
  const [ouvert, setOuvert] = useState(false);

  const choisir = (f: () => void) => {
    setOuvert(false);
    f();
  };

  const ligne = `flex min-h-[4rem] w-full items-center px-5 text-left font-display text-[20px] font-bold active:bg-ink/10 sm:hover:bg-ink/5 motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ink disabled:opacity-60`;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={ouvert}
        aria-label="Plus d'actions"
        onClick={() => setOuvert(true)}
        className={BOUTON_ICONE}
      >
        <IconePoints className="h-6 w-6" />
      </button>
      <Feuille ouverte={ouvert} titre="Plus d'actions" surFermer={() => setOuvert(false)}>
        <div className="flex flex-col gap-4">
          {grouper(entrees).map((groupe, g) => {
            // La priorité : trois pastilles, l'active à l'encre.
            if (groupe.length === 1 && groupe[0].type === "priorite") {
              const e = groupe[0];
              return (
                <div key={g}>
                  <p className={LIBELLE} id="titre-priorite">
                    Priorité
                  </p>
                  <div role="radiogroup" aria-labelledby="titre-priorite" className="flex flex-wrap gap-2">
                    {(["urgent", "important", "normal"] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        role="radio"
                        aria-checked={e.valeur === p}
                        onClick={() => choisir(() => e.surChoisir(p))}
                        className={`${puce(e.valeur === p)} min-h-12`}
                      >
                        {p === "urgent" ? "Urgent" : p === "important" ? "Important" : "Normal"}
                      </button>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <div key={g} className={GROUPE}>
                {groupe.map((e, i) => {
                  if (e.type === "priorite") {
                    // Une priorité mêlée à d'autres entrées (pas le cas
                    // aujourd'hui) : une ligne de pastilles dans le groupe.
                    return (
                      <div key={i} role="radiogroup" aria-label="Priorité" className="flex flex-wrap gap-2 px-4 py-3">
                        {(["urgent", "important", "normal"] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            role="radio"
                            aria-checked={e.valeur === p}
                            onClick={() => choisir(() => e.surChoisir(p))}
                            className={`${puce(e.valeur === p)} min-h-12`}
                          >
                            {p === "urgent" ? "Urgent" : p === "important" ? "Important" : "Normal"}
                          </button>
                        ))}
                      </div>
                    );
                  }
                  if (e.type === "lien") {
                    return (
                      <Link key={i} href={e.href} className={`${ligne} text-ink`}>
                        {e.libelle}
                      </Link>
                    );
                  }
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={e.desactive}
                      onClick={() => choisir(e.surChoisir)}
                      className={`${ligne} ${e.attention ? "text-signal-fonce" : "text-ink"}`}
                    >
                      {e.libelle}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </Feuille>
    </>
  );
}

export function EnTeteProjet({
  nomClient,
  sousTitre,
  telephone,
  adresse,
  priorite,
  statut,
  entreesMenu,
  surMessage,
  surChercher,
  citation,
  cote,
}: {
  /** 29/12 — les mots du client, tant qu'on n'a pas chiffré. */
  citation?: string | null;
  /** 29/12 — le panneau « Maintenant », à côté du client sur ordinateur. */
  cote?: React.ReactNode;
  /** Refonte (03/10, duel D lot 3) — la loupe, seulement quand le Carnet
   *  a plus de cinq entrées : elle mène à sa recherche. */
  surChercher?: () => void;
  /** 26/09 (lot D) — ouvre la feuille « Message au client ». Avec Appeler
   *  et Itinéraire : les trois gestes les plus fréquents depuis un chantier. */
  surMessage?: () => void;
  nomClient: string;
  sousTitre: string;
  telephone: string | null;
  adresse: string | null;
  priorite: Priorite;
  statut: StatutProjet;
  entreesMenu: EntreeMenu[];
}) {
  const etape = Math.max(0, ETAPES.findIndex((e) => e.statuts.includes(statut)));
  const router = useRouter();
  // 08/10 (passe de finition) — on ouvre la fiche depuis l'accueil, le
  // planning, Argent, les notes… et « ‹ Projets » menait toujours à la
  // liste. Le lien dit maintenant d'où l'on vient et y ramène ; d'ailleurs
  // (lien direct, notification), il reste « ‹ Projets ».
  const libelleRetour = useLibelleRetour();
  const classeRetour = `inline-flex min-h-12 items-center gap-1.5 rounded-full bg-surface pl-3 pr-5 font-display text-[18px] font-bold text-ink active:bg-ink/15 sm:hover:bg-ink sm:hover:text-paper motion-safe:transition-colors ${FOCUS}`;
  // 29/12 : les trois gestes, en grandes bulles blanches sur le gris du client.
  const tuile = `${TUILE_ACTION} sm:min-h-16 sm:flex-row sm:gap-2.5 sm:px-6 sm:text-[20px]`;
  const etapeLisible = `Étape ${etape + 1} sur ${ETAPES.length}`;

  return (
    <header>
      <div className="flex items-center justify-between gap-3">
        {libelleRetour ? (
          <button type="button" onClick={() => revenir(router)} className={classeRetour}>
            <IconeRetour className="h-5 w-5" /> {libelleRetour}
          </button>
        ) : (
          <Link href="/dashboard/demandes" className={classeRetour}>
            <IconeRetour className="h-5 w-5" /> Projets
          </Link>
        )}
        <div className="flex items-center">
          {surChercher && (
            <button type="button" onClick={surChercher} aria-label="Chercher dans ce projet" className={BOUTON_ICONE}>
              <IconeLoupe className="h-7 w-7" />
            </button>
          )}
          <Menu entrees={entreesMenu} />
        </div>
      </div>

      {/* 29/12 (« Le fil ») — le haut de la fiche en deux panneaux : le
          client en gris (son nom en affiche, ses mots, les trois gestes),
          et à côté ce qu'il y a à faire maintenant. */}
      <div className={`mt-2 grid gap-2 ${cote ? "xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : ""}`}>
        <div className={`arrive flex flex-col justify-between gap-7 ${PANNEAU_CLIENT}`}>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`${ETAPES[etape].libelle}, ${etapeLisible.toLowerCase()}`}>
              <span aria-hidden className="flex items-center gap-3 rounded-full bg-ink py-2.5 pl-4 pr-4 font-display text-[17px] font-bold leading-none text-paper">
                {ETAPES[etape].libelle}
                <span className="flex gap-1">
                  {ETAPES.map((e, i) => (
                    <span key={e.libelle} className={`h-2.5 w-2.5 rounded-full ${i <= etape ? "bg-pret" : "bg-paper/35"}`} />
                  ))}
                </span>
              </span>
              <MarquePriorite niveau={priorite} className="!px-4 !py-2.5 !text-[17px]" />
            </div>
            {/* Le nom passe à la ligne plutôt que d'être coupé. */}
            <h1 className="mt-5 [overflow-wrap:anywhere] font-display text-[clamp(3.25rem,16vw,7rem)] font-extrabold leading-[0.86] tracking-[-0.055em] text-ink sm:text-[clamp(3.75rem,7.5vw,7rem)] [text-wrap:balance]">
              {nomClient}
            </h1>
            {sousTitre && <p className="mt-4 line-clamp-2 text-[18px] leading-snug text-steel sm:text-[20px]">{sousTitre}</p>}
            {citation && (
              // Ses mots, tels qu'il les a écrits.
              <p className="mt-5 line-clamp-6 whitespace-pre-line [overflow-wrap:anywhere] rounded-[24px] rounded-bl-[6px] bg-paper px-5 py-4 text-[19px] leading-[1.4] text-ink">
                {citation}
              </p>
            )}
          </div>

          {(telephone || adresse || surMessage) && (
            <div className="grid auto-cols-fr grid-flow-col gap-2 sm:flex sm:flex-wrap">
              {telephone && (
                <a href={`tel:${telephone.replace(/\s/g, "")}`} className={tuile}>
                  <IconeTelephone className="h-7 w-7 sm:h-6 sm:w-6" /> Appeler
                </a>
              )}
              {surMessage && (
                <button type="button" onClick={surMessage} className={tuile}>
                  <IconeMessage className="h-7 w-7 sm:h-6 sm:w-6" /> Message
                </button>
              )}
              {adresse && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adresse)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${tuile} max-w-full`}
                >
                  <IconeLieu className="h-7 w-7 shrink-0 sm:h-6 sm:w-6" />
                  Itinéraire
                </a>
              )}
            </div>
          )}
        </div>
        {cote && (
          <div className="arrive min-w-0" style={{ "--i": 1 } as React.CSSProperties}>
            {cote}
          </div>
        )}
      </div>
    </header>
  );
}

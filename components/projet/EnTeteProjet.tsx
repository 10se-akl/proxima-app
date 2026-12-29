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
  BOUTON_CLAIR,
  BOUTON_ICONE,
  BOUTON_TEXTE_DISCRET,
  CARTE_PLEINE,
  CREUX,
  GROUPE,
  LIBELLE,
  OUVRE,
  TITRE_ECRAN,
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
// Le nom sans pastille de couleur ; « Urgent » s'écrit en mot ; chaque
// entrée du menu fait 48 px au moins.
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

/** Le menu « … » : une feuille du bas, au pouce. La priorité en trois
 *  pastilles, les actions en lignes groupées sur une carte, la clôture seule
 *  en bas, en ambre. La feuille gère l'Échap, le focus et le geste retour ;
 *  choisir referme la feuille puis lance l'action (une autre feuille peut
 *  s'ouvrir dans le même geste, voir lib/retourFeuilles.ts). */
function Menu({ entrees }: { entrees: EntreeMenu[] }) {
  const [ouvert, setOuvert] = useState(false);

  const choisir = (f: () => void) => {
    setOuvert(false);
    f();
  };

  const ligne = `flex min-h-14 w-full items-center px-4 text-left text-base font-medium disabled:opacity-60 sm:px-5 ${OUVRE}`;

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
            // La priorité : trois pastilles, l'active cerclée.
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
                        className={puce(e.valeur === p)}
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
                            className={puce(e.valeur === p)}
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
  /** Les mots du client, tant qu'on n'a pas chiffré. */
  citation?: string | null;
  /** La carte « Maintenant », à côté du client sur ordinateur. */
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
  const classeRetour = `-ml-3 ${BOUTON_TEXTE_DISCRET}`;
  const tuile = `${BOUTON_CLAIR} !px-3 max-sm:min-h-[4.5rem] max-sm:flex-col max-sm:gap-1 max-sm:text-sm`;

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
              <IconeLoupe className="h-5 w-5" />
            </button>
          )}
          <Menu entrees={entreesMenu} />
        </div>
      </div>

      {/* Le client (son nom, ses mots, les gestes pour le joindre), et à côté
          ce qu'il y a à faire maintenant. */}
      <div className={`mt-2 grid gap-4 ${cote ? "xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]" : ""}`}>
        <div className={`flex flex-col justify-between gap-6 ${CARTE_PLEINE}`}>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-steel">
              <span>
                <span className="font-medium text-ink">{ETAPES[etape].libelle}</span>, étape {etape + 1} sur {ETAPES.length}
              </span>
              <MarquePriorite niveau={priorite} />
            </p>
            {/* Le nom passe à la ligne plutôt que d'être coupé. */}
            <h1 className={`mt-2 [overflow-wrap:anywhere] ${TITRE_ECRAN}`}>{nomClient}</h1>
            {sousTitre && <p className="mt-2 line-clamp-2 text-base text-steel">{sousTitre}</p>}
            {citation && (
              // Ses mots, tels qu'il les a écrits.
              <p className={`mt-5 line-clamp-6 whitespace-pre-line px-4 py-3 text-base text-ink [overflow-wrap:anywhere] ${CREUX}`}>{citation}</p>
            )}
          </div>

          {(telephone || adresse || surMessage) && (
            <div className="grid auto-cols-fr grid-flow-col gap-2 sm:flex sm:flex-wrap">
              {telephone && (
                <a href={`tel:${telephone.replace(/\s/g, "")}`} className={tuile}>
                  <IconeTelephone className="h-5 w-5" /> Appeler
                </a>
              )}
              {surMessage && (
                <button type="button" onClick={surMessage} className={tuile}>
                  <IconeMessage className="h-5 w-5" /> Message
                </button>
              )}
              {adresse && (
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(adresse)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={tuile}
                >
                  <IconeLieu className="h-5 w-5 shrink-0" />
                  Itinéraire
                </a>
              )}
            </div>
          )}
        </div>
        {cote && (
          <div className="min-w-0">
            {cote}
          </div>
        )}
      </div>
    </header>
  );
}

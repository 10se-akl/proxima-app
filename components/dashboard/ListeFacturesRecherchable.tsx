"use client";

import { useState, type ReactNode } from "react";
import type { Ton } from "@/components/accueil/Blocs";
import { LigneDocument } from "@/components/dashboard/LigneDocument";
import { resumerAEncaisser } from "@/lib/argent";
import { aujourdhuiParis } from "@/lib/moisParis";
import { IconeDocument } from "@/components/ui/Icones";
import Link from "next/link";
import { EnTetePage } from "@/components/ui/EnTetePage";
import { BOUTON_CREUX, CARTE, CHAMP, SECONDAIRE, TUILE_ICONE, euros, puce } from "@/components/ui/recettes";
import type { Facture } from "@/types";

type FactureAvecClient = Pick<
  Facture,
  "id" | "demande_id" | "type" | "numero" | "statut" | "total_ttc" | "date_emission"
> & {
  date_echeance?: string | null;
  notifie_relance_le?: string | null;
  demandes?: { nom_client?: string } | null;
};

const LIBELLE_TYPE: Record<Facture["type"], string> = {
  facture: "Facture",
  acompte: "Acompte",
  avoir: "Avoir",
};

const LABEL_STATUT_FILTRE = [
  { cle: "tous", label: "Toutes" },
  { cle: "emise", label: "À encaisser" },
  { cle: "payee", label: "Payées" },
  { cle: "annulee", label: "Annulées" },
] as const;

/** « 2026-10-22 », la date du jour à Paris (les échéances n'ont pas d'heure). */
function jourParis(): string {
  const j = aujourdhuiParis(new Date());
  return `${j.annee}-${String(j.mois + 1).padStart(2, "0")}-${String(j.jour).padStart(2, "0")}`;
}

function statutAffiche(f: FactureAvecClient, aujourdHui: string): { texte: string; classe: string } {
  // Un avoir est créé « émis » (creer_avoir_et_annuler, schema.sql) : il ne
  // s'encaisse pas, il annule. Il le dit, avant tout le reste.
  if (f.type === "avoir") return { texte: "Avoir", classe: "bg-paper-warm text-steel" };
  if (f.statut === "payee") return { texte: "Payée", classe: "bg-succes-fond text-succes" };
  if (f.statut === "annulee") return { texte: "Annulée", classe: "bg-paper-warm text-steel" };
  // Module 40 (11/09) — une relance a déjà été PROPOSÉE à l'artisan pour
  // cette facture (voir app/api/cron/relance-factures). Même nuance neutre
  // que "Émise", seul le texte change : pas de rouge, pas de compteur de
  // retard — ce badge informe, il ne met pas la pression.
  const enRetard = !!f.date_echeance && f.date_echeance < aujourdHui;
  if (enRetard) return { texte: f.notifie_relance_le ? "En retard · relancée" : "En retard", classe: "bg-alerte-fond text-alerte-orange" };
  if (f.notifie_relance_le) return { texte: "Relancée", classe: "bg-paper-warm text-steel" };
  // 22/10 (panel) — « Émise » ne disait pas si c'était payé, envoyé ou en
  // retard. L'échéance passée se voit (même règle que l'accueil,
  // resumerAEncaisser) ; sinon, ce qu'on attend : l'argent.
  return { texte: "À encaisser", classe: "bg-paper-warm text-steel" };
}

// ============================================================
// Module 28 (06/09) — même structure que ListeDevisRecherchable.tsx :
// recherche + filtre par statut, clic vers le projet correspondant (une
// facture n'a pas d'écran dédié, elle vit dans la fiche projet qui l'a
// générée — voir FacturesProjet.tsx).
// ============================================================
type CleFiltre = (typeof LABEL_STATUT_FILTRE)[number]["cle"];

/** Refonte (03/10 — duel B, lot 2) : le total de la page Argent ouvre la
 *  liste déjà filtrée (?statut=emise). Une valeur inconnue retombe sur
 *  « Toutes ». */
export function filtreFacturesDepuis(statut: string | null | undefined): CleFiltre {
  return LABEL_STATUT_FILTRE.find((f) => f.cle === statut)?.cle ?? "tous";
}

/** 29/12 — jaune : en retard, à relancer ; vert : partie, chez le client ;
 *  neutre : payée ou annulée. */
function tonFacture(etat: string): Ton {
  if (etat === "En retard") return "pret";
  return etat === "À encaisser" ? "vous" : "neutre";
}

export function ListeFacturesRecherchable({
  factures,
  filtreInitial,
  actions,
  pied,
}: {
  factures: FactureAvecClient[];
  /** Les boutons de l'en-tête (l'export comptable, sur ordinateur). */
  actions?: ReactNode;
  /** 25/10 — sous la liste (l'export comptable, sur téléphone). */
  pied?: ReactNode;
  /** La valeur de ?statut= dans l'adresse. */
  filtreInitial?: string | null;
}) {
  const [recherche, setRecherche] = useState("");
  const [filtre, setFiltre] = useState<CleFiltre>(() => filtreFacturesDepuis(filtreInitial));

  const filtres = factures
    // « À encaisser » : les factures émises, sans les avoirs (le même
    // périmètre que le total du sous-titre, resumerAEncaisser).
    .filter((f) => filtre === "tous" || (f.statut === filtre && !(filtre === "emise" && f.type === "avoir")))
    .filter((f) => `${f.demandes?.nom_client ?? ""} ${f.numero}`.toLowerCase().includes(recherche.toLowerCase()));

  const aujourdHui = jourParis();
  // 22/10 (panel) — le reste à encaisser, le même calcul que l'accueil et
  // le Bilan (lib/argent.ts : factures émises, hors avoirs, en TTC).
  const aEncaisser = resumerAEncaisser(factures.map((f) => ({ ...f, date_echeance: f.date_echeance ?? null })));
  const nombre = factures.length === 0 ? "Aucune facture" : factures.length === 1 ? "1 facture" : `${factures.length} factures`;

  return (
    <div>
      <EnTetePage
        titre="Factures"
        sousTitre={aEncaisser.nombre > 0 ? `${nombre} · ${euros(aEncaisser.total)} TTC à encaisser` : nombre}
        actions={actions}
      >
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder="Client, numéro de facture…"
          aria-label="Rechercher une facture"
          className={CHAMP}
        />

        {/* 27/09 — Des pastilles au pouce (44 px) sur une seule rangée qui
            défile, plutôt que de petites étiquettes de 24 px sur deux lignes. */}
        {/* Design v3 (24/10) : la rangée déborde jusqu'au bord de l'écran
            (16 px, puis 20 px dès 400 px, comme la grille de la page). */}
        <div className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          {LABEL_STATUT_FILTRE.map((f) => (
            <button
              key={f.cle}
              type="button"
              onClick={() => setFiltre(f.cle)}
              aria-pressed={filtre === f.cle}
              className={puce(filtre === f.cle)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </EnTetePage>

      {/* Refonte visuelle (04/10) : la liste dans une carte. Design v3
          (24/10) : la carte des recettes, les lignes séparées du filet. */}
      <div className="mt-4">
        <div className="flex flex-col gap-2">
        {filtres.length === 0 ? (
          // Design v3 (24/10) : l'état vide — une tuile d'icône neutre, une
          // phrase, un geste (en creux : le plein reste au [+] de la barre).
          <div className="flex flex-col items-center px-5 py-10 text-center">
            <span className={TUILE_ICONE} aria-hidden>
              <IconeDocument taille={20} />
            </span>
            <p className={`mt-3 max-w-xs ${SECONDAIRE}`}>
              {factures.length === 0
                ? "Aucune facture pour le moment. Créez-en une depuis un projet dont le devis a été accepté."
                : "Aucune facture pour ce filtre."}
            </p>
            {factures.length === 0 ? (
              <Link href="/dashboard/demandes" className={`mt-4 ${BOUTON_CREUX}`}>
                Voir mes projets
              </Link>
            ) : (
              <button type="button" onClick={() => { setFiltre("tous"); setRecherche(""); }} className={`mt-4 ${BOUTON_CREUX}`}>
                Voir toutes les factures
              </button>
            )}
          </div>
        ) : (
          <>
            {filtres.map((f) => (
              <LigneDocument
                key={f.id}
                href={`/dashboard/demandes/${f.demande_id}#facturation`}
                client={f.demandes?.nom_client ?? "Client"}
                numero={`${LIBELLE_TYPE[f.type]} ${f.numero}`}
                date={`émise le ${new Date(f.date_emission).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}`}
                montant={Number(f.total_ttc ?? 0)}
                etat={statutAffiche(f, aujourdHui)}
                ton={tonFacture(statutAffiche(f, aujourdHui).texte)}
              />
            ))}
          </>
        )}
        </div>
      </div>
      {pied}
    </div>
  );
}

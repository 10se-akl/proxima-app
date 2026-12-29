"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  ajouterJours,
  aujourdhuiCle,
  cleParis,
  instantParis,
  libelleChoix,
  occupationEnConflit,
  type CleJour,
} from "./semaine";
import { heure } from "@/lib/heure";
import { CHAMP, LIBELLE } from "@/components/ui/recettes";

// ============================================================
// Choisir le jour : les sept jours qui viennent, avec ce qui est déjà pris
// (refonte 03/10, duel G, lot 3).
//
// Le même choix sert à planifier et à déplacer. Avant, une date à taper :
// l'erreur « créneau déjà pris » arrivait après, une fois le formulaire
// rempli. Ici, chaque jour dit ce qu'il porte (« 8 h Dupont · 14 h 30
// Roux », ou « Rien de prévu ») avant qu'on le touche, et un jour qui
// gênerait le créneau proposé le dit en alerte. Ce n'est qu'un
// avertissement : la base reste seule juge (contrainte de non-chevauchement),
// et l'écriture dit « Déjà pris à cette heure. » si le créneau est pris.
//
// « Un autre jour… » ouvre le champ date du téléphone pour ce qui dépasse
// la semaine. « Rien de prévu » n'est pas « libre » : l'artisan ne note pas
// tout, la ligne ne promet que ce qui est écrit au planning.
// ============================================================

type Pris = {
  id: string;
  titre: string;
  date_heure: string;
  duree_minutes: number | null;
  demandes?: { nom_client?: string } | { nom_client?: string }[] | null;
};

const nomDe = (p: Pris) => {
  const d = Array.isArray(p.demandes) ? p.demandes[0] : p.demandes;
  return d?.nom_client || p.titre;
};

export function ChoisirJour({
  jour,
  surChoisir,
  ignorer,
  creneau,
}: {
  jour: CleJour;
  surChoisir: (jour: CleJour) => void;
  /** Le rendez-vous qu'on déplace : il ne se gêne pas lui-même. */
  ignorer?: string;
  /** Le créneau proposé (heure « HH:MM » et durée) : un jour qui le gênerait le dit. */
  creneau?: { heure: string; duree: number } | null;
}) {
  const [supabase] = useState(() => createClient());
  const aujourdhui = aujourdhuiCle();
  const cles = Array.from({ length: 7 }, (_, i) => ajouterJours(aujourdhui, i));
  const [pris, setPris] = useState<Pris[] | null>(null);
  const [autreOuvert, setAutreOuvert] = useState(false);
  const horsSemaine = !cles.includes(jour);

  useEffect(() => {
    let vivant = true;
    supabase
      .from("evenements_planning")
      .select("id, titre, date_heure, duree_minutes, demandes(nom_client)")
      .eq("type", "rendez_vous")
      .neq("statut", "annule")
      .gte("date_heure", instantParis(cles[0]).toISOString())
      .lt("date_heure", instantParis(ajouterJours(cles[6], 1)).toISOString())
      .order("date_heure", { ascending: true })
      .then(({ data, error }) => {
        // Une lecture ratée n'empêche rien : les jours s'affichent sans détail.
        if (vivant) setPris(error ? [] : ((data as Pris[]) ?? []));
      });
    return () => {
      vivant = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      {/* 29/12 — deux colonnes de tuiles : les sept jours tiennent sans
          pousser le moment et l'heure hors de l'écran. Le jour choisi est
          noir, un jour qui gênerait le créneau le dit en rouge. */}
      <ul role="radiogroup" aria-label="Jour" className="grid grid-cols-2 gap-2">
        {cles.map((cle) => {
          const choisi = cle === jour && !horsSemaine;
          const duJour = (pris ?? []).filter((p) => cleParis(p.date_heure) === cle);
          const gene = creneau ? occupationEnConflit(instantParis(cle, creneau.heure), creneau.duree, duJour, ignorer) : undefined;
          const visibles = duJour.filter((p) => p.id !== ignorer);
          return (
            <li key={cle}>
              <button
                type="button"
                role="radio"
                aria-checked={choisi}
                onClick={() => {
                  setAutreOuvert(false);
                  surChoisir(cle);
                }}
                className={`flex h-full min-h-[4.75rem] w-full flex-col justify-center gap-1 rounded-[22px] rounded-bl-[6px] px-4 py-3 text-left motion-safe:transition-colors focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-ink focus-visible:ring-offset-2 focus-visible:ring-offset-surface ${
                  choisi ? "sur-nuit bg-[#0e1512] dark:ring-2 dark:ring-inset dark:ring-white" : "bg-paper-warm active:bg-ink/10"
                }`}
              >
                <span className="font-display text-[21px] font-bold leading-none tracking-[-0.02em] text-ink">{libelleChoix(cle, aujourdhui)}</span>
                <span className="line-clamp-2 text-[16px] leading-snug text-steel">
                  {pris === null ? (
                    <span aria-hidden className="block h-4 w-20 rounded-full bg-ink/10" />
                  ) : gene ? (
                    <span className={`font-bold ${choisi ? "text-pret" : "text-signal-fonce"}`}>Heure déjà prise</span>
                  ) : visibles.length === 0 ? (
                    "Rien de prévu"
                  ) : (
                    visibles.map((p) => `${heure(p.date_heure)} ${nomDe(p)}`).join(" · ")
                  )}
                </span>
              </button>
            </li>
          );
        })}
        {!autreOuvert && !horsSemaine && (
          <li>
            <button
              type="button"
              onClick={() => setAutreOuvert(true)}
              className="flex h-full min-h-[4.75rem] w-full items-center rounded-[22px] rounded-bl-[6px] px-4 py-3 text-left font-display text-[19px] font-bold leading-tight text-ink ring-2 ring-inset ring-ink motion-safe:transition-colors active:bg-ink/10 focus-visible:outline-none focus-visible:ring-[4px] focus-visible:ring-ink"
            >
              Un autre jour…
            </button>
          </li>
        )}
      </ul>

      {(autreOuvert || horsSemaine) && (
        <label className="mt-3 block">
          <span className={LIBELLE}>Un autre jour</span>
          <input
            type="date"
            min={aujourdhui}
            value={horsSemaine ? jour : ""}
            onChange={(e) => e.target.value && surChoisir(e.target.value)}
            className={CHAMP}
          />
        </label>
      )}
    </div>
  );
}

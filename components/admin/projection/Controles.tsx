"use client";

import type { ReactNode } from "react";
import { libelleMois } from "@/lib/projection/moteur";
import { CASE, FOCUS, TITRE_CARTE } from "@/components/ui/recettes";

// ============================================================
// Les petites commandes de /admin/projection (06/10) : un nombre avec son
// unité, un curseur, une case, un choix de mois, une section repliable.
// Tout se règle au clavier comme à la souris ; rien n'est enregistré en
// base (les réglages restent dans le navigateur).
// ============================================================

export const CHAMP =
  "min-h-12 w-full rounded-[16px] bg-paper px-3 text-[17px] tabular-nums text-ink ring-2 ring-inset ring-contour focus:outline-none focus:ring-[3.5px] focus:ring-ink disabled:opacity-60";
/** Le libellé et l'aide d'une commande. */
export const NOM_CHAMP = "block text-base leading-snug text-ink";
export const AIDE_CHAMP = "mt-1.5 block text-[15px] leading-snug text-steel";

export function Section({ titre, resume, ouverte = false, children }: { titre: string; resume?: ReactNode; ouverte?: boolean; children: ReactNode }) {
  return (
    <details open={ouverte} className="group rounded-[28px] bg-surface">
      <summary className={`flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-[28px] px-5 py-4 sm:px-6 [&::-webkit-details-marker]:hidden ${FOCUS}`}>
        <span className="min-w-0">
          <span className={`block ${TITRE_CARTE}`}>{titre}</span>
          {resume && <span className="mt-1 block text-base leading-snug text-steel">{resume}</span>}
        </span>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-7 w-7 shrink-0 text-ink motion-safe:transition-transform group-open:rotate-180">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      <div className="px-5 pb-6 pt-2 sm:px-6">{children}</div>
    </details>
  );
}

export function Nombre({
  label,
  valeur,
  onChange,
  suffixe,
  min,
  max,
  pas = 1,
  aide,
}: {
  label: string;
  valeur: number;
  onChange: (v: number) => void;
  suffixe?: string;
  min?: number;
  max?: number;
  pas?: number;
  aide?: string;
}) {
  return (
    <label className="block">
      <span className={NOM_CHAMP}>{label}</span>
      <span className="mt-1.5 flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          value={Number.isFinite(valeur) ? valeur : 0}
          min={min}
          max={max}
          step={pas}
          onChange={(e) => {
            const v = e.target.value === "" ? 0 : Number(e.target.value);
            if (Number.isFinite(v)) onChange(v);
          }}
          className={CHAMP}
        />
        {suffixe && <span className="shrink-0 text-[15px] text-steel">{suffixe}</span>}
      </span>
      {aide && <span className={AIDE_CHAMP}>{aide}</span>}
    </label>
  );
}

export function Curseur({ id, label, valeur, min, max, pas, suffixe, onChange, format }: {
  id: string; label: string; valeur: number; min: number; max: number; pas: number; suffixe?: string; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  return (
    <div>
      <label htmlFor={id} className="flex justify-between gap-3 text-base leading-snug text-ink">
        {label}
        <output htmlFor={id} className="whitespace-nowrap font-display text-[19px] font-extrabold tabular-nums">{format ? format(valeur) : `${valeur}${suffixe ?? ""}`}</output>
      </label>
      <input id={id} type="range" min={min} max={max} step={pas} value={valeur} onChange={(e) => onChange(Number(e.target.value))} className="mt-1 h-12 w-full accent-action" />
    </div>
  );
}

export function Interrupteur({ id, label, detail, actif, onChange }: { id: string; label: string; detail?: string; actif: boolean; onChange: (v: boolean) => void }) {
  return (
    <label htmlFor={id} className="flex min-h-12 cursor-pointer items-start gap-3 rounded-[16px] py-2.5">
      <input id={id} type="checkbox" checked={actif} onChange={(e) => onChange(e.target.checked)} className={CASE} />
      <span className="min-w-0">
        <span className="block text-[17px] text-ink">{label}</span>
        {detail && <span className="mt-0.5 block text-[15px] leading-snug text-steel">{detail}</span>}
      </span>
    </label>
  );
}

/** Un mois de la projection (0 = novembre 2026). */
export function ChoixMois({
  label,
  valeur,
  onChange,
  nbMois,
  vide,
}: {
  label: string;
  valeur: number | null;
  onChange: (v: number | null) => void;
  nbMois: number;
  /** Le libellé de l'option « aucun mois » ; sans lui, un mois est obligatoire. */
  vide?: string;
}) {
  const max = Math.max(nbMois, (valeur ?? 0) + 1);
  return (
    <label className="block">
      <span className={NOM_CHAMP}>{label}</span>
      <select
        value={valeur === null ? "" : String(valeur)}
        onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
        className={`mt-1.5 ${CHAMP}`}
      >
        {vide && <option value="">{vide}</option>}
        {Array.from({ length: max }, (_, m) => (
          <option key={m} value={m}>
            {libelleMois(m)} · mois {m + 1}
          </option>
        ))}
      </select>
    </label>
  );
}

const PASTILLE = `inline-flex min-h-12 items-center rounded-full px-4 text-left font-display text-[17px] font-bold leading-tight motion-safe:transition-colors ${FOCUS}`;
/** Un choix parmi plusieurs (durée, zoom, mode) : l'actif à l'encre. */
export const choix = (actif: boolean) => `${PASTILLE} ${actif ? "bg-ink text-paper" : "bg-paper-warm text-ink sm:hover:bg-ink/20"}`;

export function BoutonPetit({ children, onClick, plein = false, titre }: { children: ReactNode; onClick: () => void; plein?: boolean; titre?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={titre}
      className={`${PASTILLE} ${plein ? "bg-ink text-paper active:opacity-85" : "text-ink ring-2 ring-inset ring-ink active:bg-ink/15 sm:hover:bg-ink sm:hover:text-paper"}`}
    >
      {children}
    </button>
  );
}

export function nouvelId() {
  return Math.random().toString(36).slice(2, 10);
}

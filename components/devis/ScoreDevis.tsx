"use client";

import { useState } from "react";
import Link from "next/link";
import { IconeChevron } from "@/components/projet/icones";
import { BOUTON_TEXTE, FOCUS } from "@/components/ui/recettes";
import type { EvaluationDevis, PointQualite } from "@/lib/devis/qualite";
import { COMPLETIONS, CompletionMention, type ContexteCompletion } from "./CompletionMention";

// ============================================================
// Le score du devis, tel que l'artisan le voit (17/09).
//
// Il informe, il ne bloque rien : aucun bouton n'est désactivé par ce
// score, et on le dit noir sur blanc. Replié quand tout va bien, ouvert
// quand un point juridique manque vraiment.
//
// 26/09 (lot F) — une mention manquante se complète ici même : le champ,
// une raison d'une ligne, « Enregistrer » (voir CompletionMention). Le
// lien vers les paramètres ne reste que pour ce qui ne se règle pas d'un
// champ (une TVA contradictoire).
// ============================================================

function Ligne({ point, completion }: { point: PointQualite; completion?: ContexteCompletion }) {
  const surPlace = point.niveau !== "ok" && completion && COMPLETIONS[point.id];
  return (
    <li className="rounded-[24px] rounded-bl-[7px] bg-paper px-5 py-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-[18px] font-extrabold ${
            point.niveau === "attention" ? "bg-signal text-white" : "bg-pret text-[#0e1512]"
          }`}
        >
          !
        </span>
        {/* L'état n'était porté que par la couleur de la pastille : on le dit
            aussi au lecteur d'écran. */}
        <p className="min-w-0 flex-1 pt-0.5 font-display text-[21px] font-bold leading-[1.15] text-ink [text-wrap:pretty]">
          <span className="sr-only">À corriger : </span>
          {point.libelle}
        </p>
      </div>
      {surPlace ? (
        <CompletionMention pointId={point.id} contexte={completion} />
      ) : (
        <p className="mt-2 text-[17px] leading-snug text-steel [text-wrap:pretty]">{point.detail}</p>
      )}
      {point.lien && !surPlace && (
        <Link href={point.lien.href} className={`-ml-3 mt-1 ${BOUTON_TEXTE}`}>
          {point.lien.texte}
        </Link>
      )}
    </li>
  );
}

/** Ce qui est en ordre ne prend pas de place : des pastilles, à la suite. */
function EnOrdre({ points }: { points: PointQualite[] }) {
  if (points.length === 0) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {points.map((p) => (
        <li key={p.id} className="inline-flex min-h-10 items-center gap-2 rounded-full bg-succes-fond px-4 py-1.5 text-[16px] leading-tight text-succes">
          <span aria-hidden className="font-bold">✓</span>
          <span className="sr-only">OK : </span>
          {p.libelle}
        </li>
      ))}
    </ul>
  );
}

export function ScoreDevis({ evaluation, completion }: { evaluation: EvaluationDevis; completion?: ContexteCompletion }) {
  const manquesImportants = evaluation.conformite.some((p) => p.niveau === "attention");
  const [ouvert, setOuvert] = useState(manquesImportants);

  const aRevoir = (points: PointQualite[]) =>
    points.filter((p) => p.niveau !== "ok").sort((a, b) => Number(a.niveau === "conseil") - Number(b.niveau === "conseil"));
  const enOrdre = (points: PointQualite[]) => points.filter((p) => p.niveau === "ok");
  const n = evaluation.aVerifier;

  return (
    <div className="rounded-[28px] rounded-bl-[8px] bg-surface p-5 sm:rounded-[36px] sm:rounded-bl-[8px] sm:p-7">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className={`-m-2 flex w-[calc(100%+1rem)] items-center gap-4 rounded-[24px] p-2 text-left ${FOCUS}`}
      >
        <span
          aria-hidden
          className={`grid h-16 w-16 shrink-0 place-items-center rounded-full font-display text-[32px] font-extrabold leading-none ${
            n === 0 ? "bg-envoi text-white" : "bg-pret text-[#0e1512]"
          }`}
        >
          {n === 0 ? "✓" : n}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[27px] font-extrabold leading-[0.98] tracking-[-0.035em] text-ink">
            {n > 0 && <span className="sr-only">{n} </span>}
            {n === 0 ? "Tout est en ordre" : `${n > 1 ? "points" : "point"} à vérifier`}
          </span>
          <span className="mt-1.5 block text-[16px] leading-snug text-steel [text-wrap:pretty]">
            Vous restez libre d&apos;envoyer ce devis tel quel.
          </span>
        </span>
        <IconeChevron className={`h-6 w-6 shrink-0 text-ink motion-safe:transition-transform ${ouvert ? "-rotate-90" : "rotate-90"}`} />
      </button>

      {ouvert && (
        <div className="mt-5">
          <ul className="flex flex-col gap-2">
            {aRevoir(evaluation.conformite).map((p) => (
              <Ligne key={p.id} point={p} completion={completion} />
            ))}
          </ul>
          <EnOrdre points={enOrdre(evaluation.conformite)} />
          {evaluation.lisibilite.length > 0 && (
            <>
              <p className="mt-6 font-display text-[21px] font-bold leading-tight text-ink">Ce que votre client comprendra</p>
              <ul className="mt-3 flex flex-col gap-2 empty:hidden">
                {aRevoir(evaluation.lisibilite).map((p) => (
                  <Ligne key={p.id} point={p} completion={completion} />
                ))}
              </ul>
              <EnOrdre points={enOrdre(evaluation.lisibilite)} />
            </>
          )}
        </div>
      )}
    </div>
  );
}

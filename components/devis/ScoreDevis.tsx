"use client";

import { useState } from "react";
import Link from "next/link";
import { IconeChevron, IconeCoche } from "@/components/projet/icones";
import { BOUTON_TEXTE, CARTE, OUVRE, TITRE_CARTE } from "@/components/ui/recettes";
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
    <li className="py-5">
      <p className="flex items-center gap-2.5 text-base font-semibold text-ink [text-wrap:pretty]">
        {/* L'état n'est pas porté que par la couleur du point : on le dit
            aussi au lecteur d'écran. */}
        <span aria-hidden className={`h-2 w-2 shrink-0 rounded-full ${point.niveau === "attention" ? "bg-alerte-orange" : "bg-contour"}`} />
        <span className="sr-only">{point.niveau === "attention" ? "À corriger : " : "Conseil : "}</span>
        {point.libelle}
      </p>
      {surPlace ? (
        <CompletionMention pointId={point.id} contexte={completion} />
      ) : (
        <p className="mt-1 text-base text-steel [text-wrap:pretty]">{point.detail}</p>
      )}
      {point.lien && !surPlace && (
        <Link href={point.lien.href} className={`-ml-3 ${BOUTON_TEXTE}`}>
          {point.lien.texte}
        </Link>
      )}
    </li>
  );
}

/** Ce qui est en ordre ne prend pas de place : à la suite, coché. */
function EnOrdre({ points }: { points: PointQualite[] }) {
  if (points.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 py-4">
      {points.map((p) => (
        <li key={p.id} className="inline-flex items-center gap-1.5 text-sm text-steel">
          <IconeCoche className="h-4 w-4 shrink-0 text-succes" />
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
    <div className={`${CARTE} overflow-hidden`}>
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        className={`flex w-full items-center gap-4 px-5 py-4 text-left sm:px-6 ${OUVRE}`}
      >
        <span className="min-w-0 flex-1">
          <span className={`block ${TITRE_CARTE}`}>{n === 0 ? "Tout est en ordre" : `${n} ${n > 1 ? "points" : "point"} à vérifier`}</span>
          <span className="mt-0.5 block text-sm text-steel [text-wrap:pretty]">Vous restez libre d&apos;envoyer ce devis tel quel.</span>
        </span>
        <IconeChevron className={`h-5 w-5 shrink-0 text-steel motion-safe:transition-transform ${ouvert ? "-rotate-90" : "rotate-90"}`} />
      </button>

      {ouvert && (
        <div className="border-t border-gris-clair px-5 sm:px-6">
          <ul className="divide-y divide-gris-clair">
            {aRevoir(evaluation.conformite).map((p) => (
              <Ligne key={p.id} point={p} completion={completion} />
            ))}
          </ul>
          <EnOrdre points={enOrdre(evaluation.conformite)} />
          {evaluation.lisibilite.length > 0 && (
            <div className="border-t border-gris-clair pt-4">
              <p className="text-base font-semibold text-ink">Ce que votre client comprendra</p>
              <ul className="divide-y divide-gris-clair empty:hidden">
                {aRevoir(evaluation.lisibilite).map((p) => (
                  <Ligne key={p.id} point={p} completion={completion} />
                ))}
              </ul>
              <EnOrdre points={enOrdre(evaluation.lisibilite)} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

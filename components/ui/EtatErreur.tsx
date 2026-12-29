"use client";

import { BOUTON_CLAIR, BOUTON_TEXTE, CARTE_PLEINE } from "@/components/ui/recettes";

// ============================================================
// Sprint Robustesse (30/08) — voir audit-bugs-phase1.md, 🔴 "pages
// bloquées sur Chargement...". Plusieurs pages chargeaient leurs données
// sans jamais gérer l'échec : sur coupure réseau, l'écran restait
// indéfiniment sur "Chargement…", sans message, sans action possible —
// l'artisan ne pouvait que fermer l'app en pensant qu'elle était cassée.
//
// Ce composant est la réponse unique à ce problème, réutilisée partout où
// un chargement de page peut échouer : message compréhensible (jamais de
// jargon technique/code d'erreur brut) + un vrai bouton "Réessayer" qui
// relance la fonction de chargement d'origine. Toujours accompagné d'un
// lien de retour quand la page a un parent logique évident (passé par
// l'appelant, optionnel).
// ============================================================
export function EtatErreur({
  message = "Impossible de charger cette page. Vérifiez votre connexion.",
  onReessayer,
  chargement = false,
  className = "",
}: {
  message?: string;
  onReessayer: () => void;
  chargement?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-start ${CARTE_PLEINE} ${className}`}>
      <p className="max-w-xl text-base font-medium text-ink" aria-live="polite">
        {message}
      </p>
      <button type="button" onClick={onReessayer} disabled={chargement} className={`mt-4 ${BOUTON_CLAIR}`}>
        {chargement && (
          <span className="h-3.5 w-3.5 shrink-0 motion-safe:animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
        )}
        Réessayer
      </button>
    </div>
  );
}

// Variante compacte pour une erreur locale à un bloc/une carte (pas toute
// la page) — même logique, empreinte visuelle plus légère.
export function ErreurInline({
  message,
  onReessayer,
  className = "",
}: {
  message: string;
  onReessayer?: () => void;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center gap-x-1 text-base font-medium text-signal-fonce ${className}`} aria-live="polite">
      <span>{message}</span>
      {onReessayer && (
        <button
          type="button"
          onClick={onReessayer}
          className={BOUTON_TEXTE}
        >
          Réessayer
        </button>
      )}
    </div>
  );
}

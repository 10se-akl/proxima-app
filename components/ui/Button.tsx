import { ButtonHTMLAttributes } from "react";
import { BOUTON_ALERTE, BOUTON_CLAIR, BOUTON_PLEIN } from "@/components/ui/recettes";

type Variant = "primary" | "secondary" | "ghost" | "danger";

// Un seul bouton plein par écran ; une action qui efface n'est jamais pleine :
// le même bouton blanc, le mot en ambre (components/ui/recettes.ts).
const VARIANTS: Record<Variant, string> = {
  primary: BOUTON_PLEIN,
  secondary: BOUTON_CLAIR,
  ghost: BOUTON_CLAIR,
  danger: BOUTON_ALERTE,
};

// Sprint Beta Final (27/08) — 🔴I : les actions IA de la fiche projet
// (analyse, devis, réponse) ne changeaient QUE le texte du bouton pendant
// l'appel ("Analyse…") sans aucun indice visuel — un artisan sur un
// réseau de chantier lent pouvait cliquer une seconde fois en pensant que
// rien ne s'était passé. `loading` ajoute un spinner cohérent partout où
// le bouton est utilisé, désactive automatiquement le bouton (plus besoin
// de dupliquer `disabled={chargement}` en plus de `loading={chargement}`
// dans les appelants), et reste optionnel — les boutons existants sans ce
// prop ne changent pas de comportement.
export function Button({
  variant = "primary",
  className = "",
  loading = false,
  disabled,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      disabled={disabled || loading}
      className={`${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {loading && (
        <span
          className="h-3.5 w-3.5 shrink-0 motion-safe:animate-spin rounded-full border border-current border-t-transparent"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}

import type { Config } from "tailwindcss";

const config: Config = {
  // Mode sombre activé via une classe .dark sur <html> (voir
  // components/ThemeToggle.tsx et le script anti-flash dans
  // app/layout.tsx), plutôt que "media" : on veut un bouton que
  // l'utilisateur contrôle lui-même, pas uniquement la préférence système.
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      // Les couleurs et leur sens : app/globals.css. Ce sont des variables :
      // un `bg-paper` reste `bg-paper` partout, le mode sombre ne change que
      // la valeur derrière.
      colors: {
        ink: "rgb(var(--c-ink) / <alpha-value>)", // le texte
        steel: "rgb(var(--c-steel) / <alpha-value>)", // le texte secondaire
        paper: "rgb(var(--c-paper) / <alpha-value>)", // le fond de la page
        surface: "rgb(var(--c-surface) / <alpha-value>)", // une carte
        "gris-clair": "rgb(var(--c-gris-clair) / <alpha-value>)", // une bordure
        "paper-warm": "rgb(var(--c-paper-warm) / <alpha-value>)", // un creux
        contour: "rgb(var(--c-contour) / <alpha-value>)", // le contour d'un champ
        action: "rgb(var(--c-action) / <alpha-value>)", // le bouton principal
        "sur-action": "rgb(var(--c-sur-action) / <alpha-value>)",
        lien: "rgb(var(--c-lien, var(--c-action)) / <alpha-value>)", // un geste écrit
        succes: "rgb(var(--c-succes) / <alpha-value>)", // validé, payé
        "alerte-orange": "rgb(var(--c-alerte-orange) / <alpha-value>)", // à faire, en retard
        signal: "rgb(var(--c-signal) / <alpha-value>)", // une erreur : la même teinte
        "signal-fonce": "rgb(var(--c-signal-fonce) / <alpha-value>)",
        nuit: "rgb(var(--c-nuit) / <alpha-value>)", // le fond de la visionneuse
      },
      // Texte 16-17 px, détail 15 au moins. Le devis et la facture gardent
      // leurs tailles d'impression (variables posées par .doc-imprimable).
      fontSize: {
        xs: ["var(--t-xs, 0.9375rem)", { lineHeight: "var(--t-xs-lh, 1.35rem)" }],
        sm: ["var(--t-sm, 1rem)", { lineHeight: "var(--t-sm-lh, 1.5rem)" }],
        base: ["var(--t-base, 1.0625rem)", { lineHeight: "var(--t-base-lh, 1.6rem)" }],
        carte: ["1.25rem", { lineHeight: "1.35", letterSpacing: "-0.01em" }],
        section: ["1.625rem", { lineHeight: "1.25", letterSpacing: "-0.015em" }],
        titre: ["2.125rem", { lineHeight: "1.15", letterSpacing: "-0.02em" }],
      },
      boxShadow: {
        carte: "var(--ombre-carte)",
        feuille: "var(--ombre-feuille)",
      },
      // Une seule police, Inter : les trois noms restent, le temps que les
      // écrans n'en utilisent plus qu'un.
      fontFamily: {
        display: ["var(--font-app)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-app)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-app)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;

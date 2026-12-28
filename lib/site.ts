// Source unique pour l'URL publique du site — utilisée par layout.tsx,
// robots.ts, sitemap.ts, mentions-legales. Avant
// cette extraction, l'URL était dupliquée en dur dans plusieurs fichiers
// (relevé lors de l'audit du 12/08) : un changement de domaine (ex. passage
// à un .fr) obligeait à la modifier à plusieurs endroits, avec le risque
// d'en oublier un. NEXT_PUBLIC_SITE_URL est déjà utilisé ailleurs (voir
// lib/email.ts) ; on garde le même nom de variable pour rester cohérent.
// 19/10 — le domaine compyo.fr est branché : il devient l'adresse par
// défaut (balise canonique, plan du site, liens des devis et des e-mails).
// compyo.vercel.app continue de répondre (applis déjà installées, liens
// déjà envoyés).
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://compyo.fr";

/** La promesse du site (28/12/2026) : une seule, la même partout (accueil, pied
 *  de page, titre par défaut, image de partage, données pour Google). */
export const PROMESSE = "Le client écrit. Compyo prépare. Vous envoyez.";
/** Ce que c'est, en une phrase : la suite de la promesse. */
export const RESUME = "Réponses, devis, relances et factures pour les artisans du bâtiment.";

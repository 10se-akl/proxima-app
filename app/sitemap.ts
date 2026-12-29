import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { FICHES_REDIGEES } from "@/lib/metiersPages";

// Uniquement les pages publiques — pas /dashboard ni /admin (privés,
// exclus aussi de robots.ts), ni les pages de connexion (en noindex).
//
// Les pages métier ne sont ici QUE si leur contenu est écrit (voir
// lib/metiersPages.ts) : depuis le 25/09, les dix-huit.
//
// `lastModified` : la date de la dernière vraie modification du contenu
// de la page, pas la date du déploiement — une date qui change à chaque
// mise en ligne est ignorée par les moteurs. À mettre à jour à la main
// quand le texte d'une page change.
// 28/12 : les textes de presque toutes les pages ont changé. 30/12 : textes raccourcis et mise en page refaite.
const MAJ_30_12 = "2026-12-30";
const MAJ_29_12 = "2026-12-29";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_URL;
  return [
    { url: base, lastModified: MAJ_30_12, changeFrequency: "weekly", priority: 1 },
    { url: `${base}/metiers`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.9 },
    ...FICHES_REDIGEES.map((f) => ({
      url: `${base}/metiers/${f.slug}`,
      lastModified: MAJ_30_12,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${base}/fonctionnalites`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.9 },
    { url: `${base}/questions-frequentes`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/comment-ca-fonctionne`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/comparatif`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/confiance`, lastModified: MAJ_29_12, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/pourquoi-compyo`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/beta`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/demander-acces`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/a-propos`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, lastModified: MAJ_30_12, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/mentions-legales`, lastModified: MAJ_29_12, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/politique-de-confidentialite`, lastModified: MAJ_29_12, changeFrequency: "yearly", priority: 0.2 },
    { url: `${base}/cgu`, lastModified: MAJ_29_12, changeFrequency: "yearly", priority: 0.2 },
  ];
}

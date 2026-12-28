import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Fonctionnalites } from "@/components/marketing/fil/Fonctionnalites";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Fonctionnalités",
  description:
    "Ce que fait Compyo, avec de vraies captures : un message devient un projet, notes dictées, devis avec vos prix, signature en ligne, relances, factures, planning.",
  chemin: "/fonctionnalites",
});

// La liste des fonctionnalités vit aussi dans les données structurées
// globales (app/layout.tsx). La page : components/marketing/fil/Fonctionnalites.tsx.
export default function FonctionnalitesPage() {
  return <Fonctionnalites />;
}

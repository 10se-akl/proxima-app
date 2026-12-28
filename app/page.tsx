import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { PROMESSE, RESUME } from "@/lib/site";
import { Accueil } from "@/components/marketing/fil/Accueil";

// ============================================================
// Refonte navigation (Module 16, voir supabase/schema.sql) : Axel veut que
// le site vitrine et l'app fonctionnent comme un seul produit, sans jamais
// avoir besoin de se déconnecter pour naviguer de l'un à l'autre. On ne
// redirige donc pas un artisan connecté vers /dashboard ici — le Header
// détecte simplement la session et affiche "Dashboard" à la place de
// "Connexion"/"Rejoindre la bêta".
//
// 28/12/2026 — L'accueil est « Le fil » : components/marketing/fil/Accueil.tsx.
// ============================================================

// Titre « absolu » : le gabarit « %s — Compyo » du layout l'aurait doublé.
const TITRE = "Compyo : devis, relances et factures pour artisans du bâtiment";
const DESCRIPTION = `${PROMESSE} ${RESUME} Gratuit pendant la bêta.`;

export const metadata: Metadata = metaPage({ titre: TITRE, description: DESCRIPTION, chemin: "/", titreAbsolu: true });

export default function HomePage() {
  return <Accueil />;
}

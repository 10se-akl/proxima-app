import type { Metadata } from "next";
import { CadreCompte } from "@/components/marketing/site/CadreCompte";

// ============================================================
// Écran de maintenance (Module 23, supabase/schema.sql + middleware.ts).
// Volontairement 100% statique — aucun appel Supabase, aucune donnée
// dynamique : c'est justement la page qui doit continuer à s'afficher
// correctement même si le reste du site (ou Supabase) est en train de
// planter pendant qu'Axel travaille dessus.
// ============================================================

export const metadata: Metadata = {
  // SEO (05/09) — voir même correctif que /fonctionnalites : le layout
  // racine applique déjà "%s — Compyo", garder le suffixe ici le dupliquait.
  title: "Maintenance en cours",
  robots: { index: false, follow: false },
};

export default function MaintenancePage() {
  return (
    <CadreCompte
      titre="Compyo fait une pause."
      texte="Une mise à jour est en cours. Revenez dans quelques minutes : vos données n’ont pas bougé."
      retour={null}
      carte={false}
    >
      <a href="/" className="k-bouton">
        Réessayer
      </a>
    </CadreCompte>
  );
}

import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { PageFil, TitrePage } from "@/components/marketing/fil/Fil";
import { CarteMentale } from "@/components/carte-mentale/CarteMentale";
import { CATEGORIES } from "@/lib/retours/taxonomie";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Carte mentale",
  description:
    "Les grands thèmes que remonteront les artisans qui utiliseront Compyo, regroupés automatiquement par IA — sans jamais révéler qui a dit quoi.",
  chemin: "/carte-mentale",
});

// ============================================================
// Refonte "Retours produit" → carte mentale (Module 16, voir
// supabase/schema.sql). Page publique — volontairement pas cachée derrière
// une connexion, contrairement à l'ancienne /dashboard/retours : Axel veut
// que ce soit une vitrine de transparence ("vous construisez Compyo avec
// nous"), pas seulement un outil interne. Seul le vote/l'envoi d'un
// nouveau retour exige d'être connecté (voir CarteMentale.tsx).
//
// estAdmin calculé ICI, côté serveur, avant tout envoi au navigateur —
// jamais fait dans le composant client lui-même — puis simplement passé en
// prop : CarteMentale.tsx ne charge le détail nominatif
// (app/api/admin/retours) que si cette prop vaut true, et cette route
// vérifie de toute façon à nouveau process.env.ADMIN_EMAIL côté serveur
// (défense en profondeur, un client ne peut pas mentir sur ce prop pour
// obtenir le détail nominatif).
// ============================================================

export default async function CarteMentalePage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const estAdmin = Boolean(user && user.email === process.env.ADMIN_EMAIL);

  return (
    <PageFil>
      <TitrePage question="Qui décide de la suite ?" reponse="Vos retours.">
        <p className="fil-accroche">
          Chaque retour sera analysé, regroupé avec les retours similaires, et aidera à décider des prochaines
          améliorations. Les informations des autres artisans resteront toujours anonymes.
        </p>
        {/* SEO/GEO (05/09) — les bulles sont chargées côté client : les
            catégories, elles, sont une liste fixe (lib/retours/taxonomie.ts),
            on peut donc les citer sans rien inventer. */}
        <p className="sr-only">
          Catégories de retours suivies sur cette carte mentale : {CATEGORIES.map((c) => c.label).join(", ")}.
        </p>
      </TitrePage>
      <section className="fil-section fil-cadre">
        <CarteMentale estAdmin={estAdmin} />
      </section>
    </PageFil>
  );
}

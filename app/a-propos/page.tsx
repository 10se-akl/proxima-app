import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import Link from "@/components/marketing/fil/Lien";
import { Longue, Longues, PageFil, Plan, TitrePage } from "@/components/marketing/fil/Fil";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "À propos",
  description:
    "Compyo est développé par Axel Thfoin, 16 ans, seul. Une bêta gratuite, construite pour les artisans du bâtiment.",
  chemin: "/a-propos",
});

// Page "À propos", séparée de l'accueil — même logique que /fonctionnalites
// et /pourquoi-compyo : l'accueil reste court, et c'est ici que quelqu'un
// qui se demande "c'est qui, derrière Compyo ?" trouve une réponse honnête.
//
// À la demande d'Axel, elle le nomme (prénom, nom, âge, développeur solo).
// La contrainte d'origine tient : aucune anecdote enjolivée au-delà de ce
// qu'il a décrit. 28/12/2026 : elle parle à la première personne.
export default function AProposPage() {
  return (
    <PageFil>
      <TitrePage question="C’est qui, derrière Compyo ?" reponse="Axel Thfoin, 16 ans.|Seul.">
        <p className="fil-accroche">Pas de levée de fonds, pas d’équipe commerciale, pas d’histoire enjolivée.</p>
      </TitrePage>

      <Longues>
        <Longue question="Pourquoi les artisans ?">
          <p>
            J’ai toujours voulu construire quelque chose d’utile. L’idée de Compyo est partie d’une
            discussion avec un ami, qui m’a parlé d’un problème qu’il rencontrait dans son métier
            d’artisan.
          </p>
          <p>
            En creusant, j’ai réalisé que ce n’était pas un cas isolé&nbsp;: des appels qui coupent le chantier,
            des devis refaits le soir, des photos éparpillées entre la galerie du téléphone et trois conversations.
          </p>
        </Longue>
        <Longue question="Et ça devient quoi ?">
          <p>
            Un outil qui règle vraiment ce problème, sans fonctions superflues. Je ne veux pas le construire dans mon
            coin&nbsp;: la <Link href="/beta">bêta</Link> sert à le mettre entre les mains de ses premiers artisans, sur
            leurs chantiers, et à le faire évoluer avec leurs retours.
          </p>
          <p>
            Une question sur le projet&nbsp;? <Link href="/contact">Écrivez-moi</Link>.
          </p>
        </Longue>
      </Longues>

      <Plan de="nuit">
        <h2 className="fil-geant">Je ne veux pas remplacer les artisans.</h2>
        <p className="fil-moyen" style={{ marginTop: 26 }}>
          Je veux supprimer les tâches répétitives.
        </p>
      </Plan>
    </PageFil>
  );
}

import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import Link from "next/link";
import { Bulle, Fil, Longue, Longues, PageFil, TitrePage } from "@/components/marketing/fil/Fil";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "À propos",
  description:
    "Compyo est développé par Axel Thfoin, développeur indépendant de 16 ans, en bêta gratuite, construit pour les artisans du bâtiment.",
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
      <TitrePage question="C’est qui, derrière Compyo ?" reponse="Axel Thfoin, 16 ans. Seul, en indépendant.">
        <p className="fil-accroche">Pas de levée de fonds, pas d&apos;équipe commerciale, pas d&apos;histoire enjolivée.</p>
      </TitrePage>

      <Longues>
        <Longue question="Pourquoi les artisans ?">
          <p>
            J&apos;ai toujours voulu construire quelque chose d&apos;utile. L&apos;idée de Compyo est partie d&apos;une
            discussion avec un ami, qui m&apos;a parlé d&apos;un problème qu&apos;il rencontrait dans son métier
            d&apos;artisan.
          </p>
          <p>
            En creusant, j&apos;ai réalisé que ce n&apos;était pas un cas isolé&nbsp;: des appels qui coupent le chantier,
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

      <Fil etiquette="La devise de Compyo">
        <Bulle de="vous">
          <h2>
            Nous ne voulons pas remplacer les artisans. Nous voulons supprimer les tâches répétitives.
          </h2>
        </Bulle>
      </Fil>
    </PageFil>
  );
}

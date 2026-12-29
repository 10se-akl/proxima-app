import { fr } from "@/components/marketing/fil/fr";
import type { Metadata } from "next";
import { faqPage, metaPage } from "@/lib/seo";
import Link from "@/components/marketing/fil/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { Longue, Longues, PageFil, TitrePage } from "@/components/marketing/fil/Fil";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Compyo est-il sérieux et sécurisé ?",
  description:
    "Qui fait Compyo, où sont hébergées les données, qui y a accès : des réponses factuelles avant de confier ses données clients à un nouvel outil.",
  chemin: "/confiance",
});

// ============================================================
// /confiance — « qui a fait ce site, est-ce sérieux, est-ce sécurisé,
// pourquoi pas de société ? » (demande d'Axel, 02/09). Ton factuel, sans
// réassurance vague, limites comprises.
//
// 28/12/2026 (« Le fil ») : les questions affichées et celles décrites aux
// moteurs (FAQPage) sont la même liste ; avant, les réponses balisées
// n'étaient pas dans la page.
// ============================================================
type Reponse = { question: string; reponse: string; suite?: string; lien?: { href: string; texte: string } };

const REPONSES: Reponse[] = [
  {
    question: "Qui a fait Compyo ?",
    reponse:
      "Compyo est développé par Axel Thfoin, 16 ans, seul. Il n’y a pas d’équipe derrière.",
    lien: { href: "/a-propos", texte: "L’histoire du projet" },
  },
  {
    question: "Où sont mes données ?",
    reponse:
      "Le site et l’application sont chez Vercel. La base de données, avec vos données et celles de vos clients, est chez Supabase, dans l’Union européenne (région de Stockholm, en Suède). Elles sont chiffrées pendant leur transport et à leur stockage.",
    suite:
      "Quand Compyo prépare un projet, une réponse ou un devis, le message, la capture ou les notes sont envoyés à l’IA d’Anthropic, une société américaine. Le nom du client peut y figurer.",
  },
  {
    question: "Qui peut les voir ?",
    reponse:
      "Votre entreprise, et Axel. Chaque entreprise ne voit que ses propres projets, clients et devis. Axel a un accès technique à la base, avec un seul compte administrateur. Vos données ne sont ni vendues, ni partagées à des fins commerciales, et peuvent être supprimées sur simple demande.",
    lien: { href: "/politique-de-confidentialite", texte: "La politique de confidentialité" },
  },
  {
    question: "Et si j’arrête Compyo ?",
    reponse:
      "Vos devis et vos factures s’enregistrent en PDF, un par un, et la liste de vos factures sort dans un fichier pour tableur. Il n’y a pas encore de bouton pour tout récupérer d’un coup. Le plus sûr : gardez une copie de chaque devis signé et de chaque facture. Pour fermer votre compte, un e-mail suffit : vos données sont effacées en un mois au plus.",
  },
  {
    question: "Et si Compyo s’arrête ?",
    reponse:
      "Vous êtes prévenu par e-mail au moins 30 jours avant, pour avoir le temps d’enregistrer vos devis et vos factures. Vos données sont ensuite effacées. C’est écrit dans les conditions d’utilisation.",
    lien: { href: "/cgu", texte: "Les conditions d’utilisation" },
  },
  {
    question: "C’est impossible à pirater ?",
    reponse:
      "Non, et aucun outil en ligne ne peut le promettre. En cas de faille touchant vos données, vous êtes informé sans délai injustifié, la CNIL est prévenue sous 72 heures si la faille présente un risque pour vos droits, et les personnes concernées le sont aussi si ce risque est élevé (articles 33 et 34 du RGPD).",
  },
  {
    question: "Compyo est une société ?",
    reponse:
      "Pas encore. Créer une entreprise a un coût, et Axel veut d’abord de vrais retours d’artisans : est-ce que l’outil fait gagner du temps, est-ce qu’il tient dans la durée. C’est pour ça que Compyo reste une bêta gratuite, limitée à 20 places.",
    suite:
      "Concrètement, sans SIRET ni assurance professionnelle, c’est Axel personnellement qui reste responsable. Un conseil franc : pour l’instant, ne faites pas de Compyo le seul endroit où vous gardez des informations critiques.",
  },
];

export default function ConfiancePage() {
  return (
    <PageFil>
      <JsonLd donnees={faqPage(REPONSES)} />
      <TitrePage question="C’est sérieux ? C’est sécurisé ?" reponse="Voici les faits,|et ce qu’on ne promet pas." />
      <Longues>
        {REPONSES.map((r) => (
          <Longue key={r.question} question={r.question}>
            <p>{fr(r.reponse)}</p>
            {r.suite && <p>{fr(r.suite)}</p>}
            {r.lien && (
              <p>
                <Link className="fil-lien-seul" href={r.lien.href}>
                  {r.lien.texte}
                </Link>
              </p>
            )}
          </Longue>
        ))}
        <Longue question="J’ai une autre question.">
          <p>
            Écrivez directement à Axel&nbsp;: chaque message est lu. <Link href="/contact">Nous contacter</Link>
          </p>
        </Longue>
      </Longues>
    </PageFil>
  );
}

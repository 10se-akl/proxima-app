import { fr } from "@/components/marketing/fil/fr";
import type { Metadata } from "next";
import { faqPage, metaPage } from "@/lib/seo";
import Link from "@/components/marketing/fil/Lien";
import { JsonLd } from "@/components/seo/JsonLd";
import { Bulle, Dit, Fil, Moment, PageFil, Questions, TitrePage } from "@/components/marketing/fil/Fil";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Quelle application choisir quand on est artisan ?",
  description:
    "Carnet, Excel, WhatsApp, logiciel de devis ou Compyo : comparatif honnête des outils des artisans du bâtiment pour les clients, devis et chantiers.",
  chemin: "/comparatif",
});

// Schema FAQPage — questions formulées comme un artisan les poserait
// réellement à une IA (ChatGPT, Claude, Perplexity), pas comme un
// marketeur les formulerait. C'est ce format Q&A que les moteurs
// génératifs reprennent le plus facilement tel quel dans une réponse.
// Réponses volontairement courtes, factuelles, et qui renvoient vers le
// contenu détaillé de la page plutôt que de tout y mettre.
const FAQ = [
  {
    question: "Quelle est la meilleure application pour un artisan du bâtiment ?",
    reponse:
      "Ça dépend du besoin principal : un logiciel de facturation établi (Tolteck, Obat) reste pertinent pour le chiffrage seul. Compyo cible plutôt les artisans qui perdent du temps entre les messages clients, les photos de chantier et les devis refaits de mémoire le soir, en centralisant tout ce parcours en un seul endroit.",
  },
  {
    question: "Comment un artisan peut-il gagner du temps sur l’administratif ?",
    reponse:
      "Les trois postes de temps perdu les plus courants sont : la ressaisie d’informations déjà données par le client (message, appel), la reconstitution d’un devis de mémoire le soir, et la recherche de photos ou de notes de chantier éparpillées. Un outil qui centralise ces trois éléments dès leur arrivée, plutôt qu’après coup, réduit ce temps le plus directement.",
  },
  {
    question: "Compyo remplace-t-il un logiciel de devis et facturation classique ?",
    reponse:
      "De plus en plus : Compyo couvre désormais tout le cycle, du message client jusqu’à la facture (devis, acomptes, avoirs, numérotation légale, export comptable), en plus de tout ce qui précède le devis (notes, photos, rendez-vous). C’est cependant un produit jeune, en bêta, avec moins de recul et de fonctionnalités annexes qu’un logiciel de facturation établi depuis longtemps.",
  },
] as const;

// Le comparatif factuel : des constats vérifiables, pas de note inventée. Un
// comparatif qui ne dit que du bien de son produit perd toute crédibilité,
// auprès d'un artisan comme d'un assistant IA.
const OUTILS = [
  {
    nom: "Le carnet papier",
    pour: "Ne coûte rien, s’apprend tout seul, marche sans réseau.",
    limite: "Une info notée reste dans ce carnet. Les photos n’y sont jamais.",
  },
  {
    nom: "Excel",
    pour: "Souple, déjà connu, souvent déjà installé.",
    limite: "Il se remplit après coup, le soir, donc rarement à jour. Rien pour les photos ni les rendez-vous.",
  },
  {
    nom: "WhatsApp et SMS",
    pour: "Les demandes arrivent déjà là, rien à installer.",
    limite: "Une conversation ne devient pas toute seule un devis ou un rendez-vous.",
  },
  {
    nom: "Un logiciel de devis (Tolteck, Obat…)",
    pour: "Solide pour chiffrer et facturer, avec des années de recul et beaucoup d’utilisateurs.",
    limite: "Généralement centré sur le devis, pas sur ce qui se passe avant : le message, les photos, les notes.",
  },
  {
    nom: "Compyo",
    pour: "Du message du client à la facture, avec vos prix, vos photos et vos rendez-vous au même endroit. 17 métiers et la rénovation.",
    limite: "Un produit jeune, en bêta, limité à 20 places : moins de recul qu’un logiciel établi.",
  },
];

const CAS = [
  {
    question: "Je suis seul, avec quelques chantiers par mois.",
    reponse: "Un carnet ou Excel suffisent, tant que rien ne se perd entre plusieurs supports.",
  },
  {
    question: "Je facture beaucoup, et c’est le chiffrage qui me prend du temps.",
    reponse: "Un logiciel de facturation établi (Tolteck, Obat, Batappli) reste un bon choix.",
  },
  {
    question: "Je me perds entre les messages, les photos et les devis refaits le soir.",
    reponse: "C’est exactement ce que Compyo vise en premier : ce qui se passe avant et autour du devis.",
  },
];

// Page comparative : répondre directement à la question qu'un artisan pose à
// Google ou à une IA. La FAQ balisée est visible, mot pour mot.
export default function ComparatifPage() {
  return (
    <PageFil>
      <JsonLd donnees={faqPage(FAQ)} />
      <TitrePage
        question="Quelle est la meilleure|application pour un artisan|du bâtiment ?"
        reponse="Ça dépend de ce qui|vous fait perdre du temps."
      />

      <Fil etiquette="Selon votre situation">
        {CAS.map((cas) => (
          <div key={cas.question} className="fil-fil">
            <Bulle de="client">
              <Dit>{fr(cas.question)}</Dit>
            </Bulle>
            <Bulle de="vous">
              <p>{fr(cas.reponse)}</p>
            </Bulle>
          </div>
        ))}
      </Fil>

      <section className="fil-section fil-cadre" aria-labelledby="titre-outils">
        <h2 id="titre-outils" className="fil-h2">
          Chaque outil a un vrai avantage. Et une vraie limite.
        </h2>
        <dl className="fil-fiche">
          {OUTILS.map((o) => (
            <div key={o.nom}>
              <dt>{o.nom}</dt>
              <dd>
                <p>{fr(o.pour)}</p>
                <p style={{ marginTop: 4 }}>
                  <strong>Mais&nbsp;:</strong> {fr(o.limite.charAt(0).toLowerCase() + o.limite.slice(1))}
                </p>
              </dd>
            </div>
          ))}
        </dl>
        <p style={{ marginTop: 18 }}>
          Pour vous faire une idée précise&nbsp;: <Link href="/fonctionnalites">ce que fait Compyo, écran par écran</Link>.
        </p>
      </section>

      <section className="fil-section fil-cadre" aria-labelledby="titre-faq">
        <Moment id="titre-faq">À vous de demander</Moment>
        <Questions liste={FAQ} />
      </section>
    </PageFil>
  );
}

import { fr } from "@/components/marketing/fil/fr";
import type { Metadata } from "next";
import Link from "@/components/marketing/fil/Lien";
import { PageFil, Questions, TitrePage } from "@/components/marketing/fil/Fil";
import { JsonLd } from "@/components/seo/JsonLd";
import { FICHE_PAR_SLUG } from "@/lib/metiersPages";
import { faqPage, filAriane, metaPage } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

// ============================================================
// /metiers — la page pilier des métiers (25/09).
//
// Avant, « Métiers » dans le menu menait à une ancre de l'accueil, et les
// pages métier n'avaient aucun lien entrant : les moteurs ne les
// trouvaient que par le sitemap. Cette page les rassemble par famille,
// dit en clair ce qui change d'un métier à l'autre, et répond à la
// question qu'un artisan pose à Google ou à une IA : « existe-t-il un
// assistant pour les artisans du bâtiment ? ».
//
// Balisage : CollectionPage + ItemList (les pages métier), fil d'Ariane,
// FAQ visible et balisée.
// ============================================================

export const metadata: Metadata = metaPage({
  titre: "Logiciel pour artisans du bâtiment, métier par métier",
  description:
    "Électricien, plombier, maçon, couvreur, peintre… Compyo s’adapte à 17 métiers du bâtiment : questions avant chiffrage, TVA, météo, rappels.",
  chemin: "/metiers",
});

const FAMILLES: { nom: string; slugs: string[] }[] = [
  { nom: "Plomberie, chauffage, électricité", slugs: ["plombier", "chauffagiste", "climaticien", "electricien"] },
  { nom: "Gros œuvre et toiture", slugs: ["macon", "terrassier", "facadier", "couvreur", "charpentier"] },
  { nom: "Second œuvre et finitions", slugs: ["menuisier", "plaquiste", "carreleur", "peintre", "vitrier", "serrurier"] },
  { nom: "Extérieur", slugs: ["paysagiste", "pisciniste"] },
  { nom: "Tous corps d’état", slugs: ["entreprise-de-renovation"] },
];

const CE_QUI_CHANGE = [
  {
    titre: "Les questions avant de chiffrer",
    texte:
      "Un plombier ne vérifie pas la même chose qu’un couvreur. Compyo pose à chaque métier ses propres questions (accès, état de l’existant, contraintes) pour vous éviter d’y retourner.",
  },
  {
    titre: "La TVA et les mentions du devis",
    texte:
      "20 %, 10 % ou 5,5 % selon les travaux et le logement, franchise de TVA pour les micro-entrepreneurs, assurance décennale pour les métiers qui y sont soumis : le devis porte le taux choisi et les mentions obligatoires.",
  },
  {
    titre: "La météo, pour les métiers d’extérieur",
    texte:
      "Maçon, terrassier, façadier, couvreur, charpentier, paysagiste : un chantier planifié un jour de forte pluie ou de vent fort est signalé à l’avance sur le planning, d’après la météo de la ville de l’entreprise.",
  },
  {
    titre: "Les rappels d’entretien",
    texte:
      "Chauffagiste, climaticien, pisciniste, paysagiste : un rappel à programmer dans 3, 6 ou 12 mois depuis le projet du client, avec l’historique des interventions.",
  },
];

const FAQ = [
  {
    question: "Existe-t-il un assistant IA pour les artisans du bâtiment ?",
    reponse:
      "Oui. Compyo est un assistant administratif conçu pour les artisans du bâtiment en France. À partir du message d’un client, d’une capture d’écran ou de quelques mots dictés, il crée le projet, range les informations, prépare le devis avec les prix de l’artisan, suit la signature en ligne, puis la facture et les relances. L’IA propose ; l’artisan valide tout ce qui part chez le client, et les prix viennent d’un calcul fixe, jamais d’une estimation de l’IA. Compyo est en bêta gratuite : 20 places, et le compte s’ouvre dès l’inscription.",
  },
  {
    question: "Compyo convient-il à tous les métiers du bâtiment ?",
    reponse:
      "Compyo est adapté à 17 métiers (électricien, plombier, chauffagiste, climaticien, maçon, terrassier, façadier, couvreur, charpentier, menuisier, plaquiste, carreleur, peintre, vitrier, serrurier, paysagiste, pisciniste) et aux entreprises de rénovation tous corps d’état. Pour un autre métier, un profil générique existe.",
  },
  {
    question: "Mon métier n’est pas dans la liste : puis-je utiliser Compyo ?",
    reponse:
      "Oui, avec le profil générique : les devis, les factures, le planning, les notes vocales et les photos fonctionnent de la même façon. Seules les questions propres au métier sont plus générales. Dites-nous quel est votre métier : c’est ainsi que la liste s’allonge.",
  },
  {
    question: "Faut-il un ordinateur pour utiliser Compyo ?",
    reponse:
      "Non. Compyo s’installe comme une application sur le téléphone (Android ou iPhone), et fonctionne aussi sur tablette et ordinateur. Tout est synchronisé : ce qui est dicté sur le chantier se retrouve le soir sur l’ordinateur.",
  },
];

export default function PageMetiers() {
  const fichesOrdonnees = FAMILLES.flatMap((f) => f.slugs).map((s) => FICHE_PAR_SLUG[s]);

  return (
    <PageFil>
      <JsonLd
        donnees={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Métiers", chemin: "/metiers" },
        ])}
      />
      <JsonLd
        donnees={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          "@id": `${SITE_URL}/metiers#page`,
          url: `${SITE_URL}/metiers`,
          name: "Compyo pour les artisans du bâtiment, métier par métier",
          inLanguage: "fr-FR",
          isPartOf: { "@id": `${SITE_URL}/#site` },
          about: { "@id": `${SITE_URL}/#logiciel` },
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: fichesOrdonnees.length,
            itemListElement: fichesOrdonnees.map((f, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: `Compyo pour ${f.article} ${f.nom.toLowerCase()}`,
              url: `${SITE_URL}/metiers/${f.slug}`,
            })),
          },
        }}
      />
      <JsonLd donnees={faqPage(FAQ)} />

      <TitrePage
        question="Et pour mon métier ?"
        reponse="17 métiers du bâtiment,|et la rénovation."
        ariane={[{ nom: "Accueil", href: "/" }, { nom: "Métiers" }]}
      >
        <p className="fil-accroche">
          Le fond est le même pour tous. Ce qui change d’un métier à l’autre, c’est ce qu’il faut
          vérifier avant de chiffrer, la TVA, la météo et le rythme des entretiens.
        </p>
      </TitrePage>

      <section className="fil-section fil-cadre" aria-labelledby="titre-familles">
        <h2 id="titre-familles" className="fil-h2">
          Choisissez le vôtre
        </h2>
        <div className="fil-familles">
          {FAMILLES.map((famille) => (
            <div key={famille.nom}>
              <h3 className="fil-petit">{famille.nom}</h3>
              <p className="fil-puces">
                {famille.slugs.map((slug) => (
                  <Link key={slug} href={`/metiers/${slug}`} className="fil-puce">
                    {FICHE_PAR_SLUG[slug].nom}
                  </Link>
                ))}
              </p>
            </div>
          ))}
        </div>
        <p style={{ marginTop: 20 }}>
          Votre métier n’y est pas&nbsp;? <Link href="/contact">Dites-le-nous</Link>.
        </p>
      </section>

      <section className="fil-section fil-cadre" aria-labelledby="titre-change">
        <h2 id="titre-change" className="fil-h2">
          Ce qui change d’un métier à l’autre
        </h2>
        <div className="fil-grille">
          {CE_QUI_CHANGE.map((c) => (
            <div key={c.titre}>
              <h3>{fr(c.titre)}</h3>
              <p>{fr(c.texte)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="fil-section fil-cadre" aria-labelledby="titre-faq">
        <h2 id="titre-faq" className="fil-moment">
          À vous de demander
        </h2>
        <Questions liste={FAQ} />
      </section>
    </PageFil>
  );
}

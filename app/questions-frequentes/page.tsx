import type { Metadata } from "next";
import Link from "next/link";
import { Moment, PageFil, Questions, TitrePage, type QuestionReponse } from "@/components/marketing/fil/Fil";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqPage, filAriane, metaPage } from "@/lib/seo";

// ============================================================
// /questions-frequentes (25/09) — ce qu'un artisan demande avant
// d'essayer Compyo, et ce qu'un assistant IA a besoin de savoir pour en
// parler juste.
//
// Des réponses courtes, qui se suffisent à elles-mêmes : c'est la forme
// que Google et les assistants (ChatGPT, Perplexity, Gemini, Claude,
// Copilot) reprennent pour répondre. Rien que du vérifiable dans
// l'application ; ce qui n'existe pas encore est dit.
//
// Les questions déjà traitées ailleurs ne sont pas recopiées : sécurité
// et hébergement → /confiance ; choix d'un outil → /comparatif ; métiers
// → /metiers ; bêta → /beta. Elles sont liées depuis ici.
// ============================================================

export const metadata: Metadata = metaPage({
  titre: "Questions fréquentes sur Compyo",
  description:
    "Qu'est-ce que Compyo, combien coûte-t-il, l'IA fixe-t-elle les prix, où sont les données : les réponses courtes aux questions des artisans.",
  chemin: "/questions-frequentes",
});

const THEMES: { id: string; titre: string; questions: QuestionReponse[] }[] = [
  {
    id: "en-bref",
    titre: "Compyo en bref",
    questions: [
      {
        question: "Qu'est-ce que Compyo ?",
        reponse:
          "Compyo est le compagnon des artisans du bâtiment. C'est une application web, utilisable sur téléphone, tablette et ordinateur, qui suit un chantier du premier message du client à la facture réglée : elle crée le projet, range les notes vocales et les photos, prépare le devis avec les prix de l'artisan, fait signer le client en ligne, puis s'occupe des factures, des relances et du planning.",
      },
      {
        question: "À qui s'adresse Compyo ?",
        reponse:
          "Aux artisans du bâtiment en France, seuls ou avec une petite équipe : électriciens, plombiers, chauffagistes, climaticiens, maçons, terrassiers, façadiers, couvreurs, charpentiers, menuisiers, plaquistes, carreleurs, peintres, vitriers, serruriers, paysagistes, piscinistes, et entreprises de rénovation. Chaque métier a ses propres questions avant chiffrage.",
        lien: { href: "/metiers", texte: "Compyo, métier par métier" },
      },
      {
        question: "Combien coûte Compyo ?",
        reponse:
          "Il n'y a pas encore de tarif public. Compyo est en bêta : pendant cette période, il est gratuit, sans carte bancaire. Le prix sera annoncé avant la fin de la bêta.",
      },
      {
        question: "Comment commencer ?",
        reponse:
          "En créant votre compte : votre nom, votre métier, votre téléphone, votre email et un mot de passe. Votre espace s'ouvre tout de suite, dans la limite des 20 places de la bêta (ensuite, liste d'attente).",
        lien: { href: "/demander-acces", texte: "Créer mon compte gratuit" },
      },
    ],
  },
  {
    id: "au-quotidien",
    titre: "Au quotidien",
    questions: [
      {
        question: "Comment un nouveau projet est-il créé ?",
        reponse:
          "Le plus souvent, depuis le message du client : vous partagez un SMS, un message WhatsApp, un e-mail ou une capture d'écran vers Compyo, qui en tire le nom, l'adresse, le téléphone et la demande. Vous pouvez aussi créer un projet à la main.",
      },
      {
        question: "Peut-on dicter ses notes sur le chantier ?",
        reponse:
          "Oui. Une note vocale dictée sur place est transcrite et rangée dans le projet du client, avec les photos prises au même moment. Le soir, tout est au même endroit pour chiffrer.",
      },
      {
        question: "Faut-il installer une application depuis un store ?",
        reponse:
          "Non. Compyo s'installe depuis le site, sur l'écran d'accueil du téléphone ou de l'ordinateur, et s'ouvre ensuite comme une application. Il fonctionne sur Android, iPhone, tablette et ordinateur, avec les mêmes données partout.",
        lien: { href: "/installer", texte: "Installer l'application" },
      },
      {
        question: "Compyo gère-t-il le planning ?",
        reponse:
          "Oui : rendez-vous et chantiers dans un même planning, où un créneau pris ne peut pas l'être deux fois. Pour les métiers d'extérieur, un chantier prévu un jour de forte pluie ou de vent fort est signalé à l'avance, d'après la météo de la ville de votre entreprise.",
      },
    ],
  },
  {
    id: "devis-factures",
    titre: "Devis et factures",
    questions: [
      {
        question: "Comment Compyo prépare-t-il un devis ?",
        reponse:
          "À partir du message du client et de vos notes, l'IA propose les lignes du devis. Les photos restent rangées dans le projet : elles ne servent pas à chiffrer. Les montants, eux, viennent d'un calcul fixe fondé sur vos taux horaires, vos prix et votre marge. Vous relisez et corrigez chaque ligne avant l'envoi. Pour une intervention simple, le devis express se remplit à la main, sans IA.",
      },
      {
        question: "Les mentions obligatoires figurent-elles sur les devis et les factures ?",
        reponse:
          "Oui, depuis vos paramètres : taux de TVA ou mention de franchise (« TVA non applicable, art. 293 B du CGI »), délai de validité, assurance décennale et responsabilité civile professionnelle, médiateur de la consommation. Compyo signale ce qui manque avant l'envoi.",
      },
      {
        question: "Le client peut-il signer le devis en ligne ?",
        reponse:
          "Oui. Il reçoit un lien, consulte le devis sur son téléphone ou son ordinateur, puis l'accepte en le signant, ou le refuse. Vous voyez aussitôt sa réponse.",
      },
      {
        question: "Compyo fait-il aussi les factures ?",
        reponse:
          "Oui, depuis le devis accepté : facture d'acompte, facture de solde qui déduit les acomptes, avoir, avec une numérotation continue et un export pour la comptabilité. Les relances de paiement sont préparées en brouillon ; vous décidez de les envoyer.",
      },
    ],
  },
  {
    id: "ia-controle",
    titre: "Qui décide",
    questions: [
      {
        question: "L'IA fixe-t-elle les prix des devis ?",
        reponse:
          "Non. L'IA aide à rédiger et à ranger ; aucun prix n'est inventé ou estimé par un modèle de langage. Les montants sont calculés à partir des coûts, de la marge et de la TVA que l'artisan a lui-même paramétrés.",
      },
      {
        question: "Compyo envoie-t-il des messages à mes clients sans moi ?",
        reponse:
          "Jamais. Devis, factures, relances, messages : rien ne part chez un client sans votre validation explicite.",
      },
      {
        question: "Compyo est-il un chatbot ?",
        reponse:
          "Non. Il n'y a pas de fenêtre où poser des questions à une IA. Compyo agit sur ce que vous lui donnez — un message de client, une note vocale, une photo — pour ranger, préparer et rappeler, et vous laisse décider.",
        lien: { href: "/pourquoi-compyo", texte: "Un copilote, pas un remplaçant" },
      },
      {
        question: "Où sont hébergées les données ?",
        reponse:
          "La base de données est hébergée dans l'Union européenne (Supabase, région de Stockholm), le site chez Vercel ; les données sont chiffrées pendant leur transport et à leur stockage. Chaque entreprise ne voit que ses propres données.",
        lien: { href: "/confiance", texte: "Sécurité et transparence" },
      },
    ],
  },
];

const TOUTES = THEMES.flatMap((t) => t.questions);

export default function PageQuestionsFrequentes() {
  return (
    <PageFil>
      <JsonLd
        donnees={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Questions fréquentes", chemin: "/questions-frequentes" },
        ])}
      />
      <JsonLd donnees={faqPage(TOUTES)} />
      <TitrePage question="J’ai une question." reponse="Les réponses sont courtes.">
        <nav aria-label="Thèmes" className="fil-puces" style={{ marginTop: 22 }}>
          {THEMES.map((t) => (
            <a key={t.id} href={`#${t.id}`} className="fil-puce">
              {t.titre}
            </a>
          ))}
        </nav>
      </TitrePage>

      {THEMES.map((theme) => (
        <section key={theme.id} id={theme.id} className="fil-cadre fil-ancre" aria-label={theme.titre}>
          <h2 className="fil-moment">{theme.titre}</h2>
          <Questions liste={theme.questions} />
        </section>
      ))}

      <section className="fil-section fil-cadre">
        <Moment>Autre chose&nbsp;?</Moment>
        <p>
          <Link href="/contact">Écrivez-nous</Link>, chaque message est lu. Ou voyez{" "}
          <Link href="/comparatif">le comparatif des outils</Link> et <Link href="/confiance">où sont vos données</Link>.
        </p>
      </section>
    </PageFil>
  );
}

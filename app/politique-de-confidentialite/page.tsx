import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { EMAIL_CONTACT, lienEmail } from "@/lib/contact";
import { LayoutJuridique } from "@/components/marketing/LayoutJuridique";

// 29/12/2026 — réécrite à partir de ce que fait le code, table par table
// (supabase/schema.sql) et service par service. À REVOIR dès qu'on ajoute
// une donnée, un prestataire ou un envoi vers l'extérieur.
//
// Durées : la mesure d'audience s'efface toute seule (Module 44, 13 mois).
// Rien d'autre ne s'efface tout seul : les autres durées sont tenues à la
// main par Axel (voir docs/deploiement-equipe.md, « Fermer un compte »).
// Deux ans d'inactivité et trois ans après le dernier échange viennent du
// référentiel « gestion des activités commerciales » de la CNIL.
export const metadata: Metadata = metaPage({
  titre: "Politique de confidentialité",
  description:
    "Quelles données Compyo enregistre, pourquoi, combien de temps, chez qui, et comment les artisans et leurs clients peuvent les voir ou les faire effacer.",
  chemin: "/politique-de-confidentialite",
});

type Fiche = { titre: string; quoi: string; pourquoi: string; base: string; duree: string };

const ARTISANS: Fiche[] = [
  {
    titre: "Votre inscription",
    quoi: "Nom, prénom, métier, téléphone, e-mail, nom de l’entreprise si vous le donnez, et un mot de passe. Le mot de passe est enregistré sous une forme que personne ne peut relire, pas même nous.",
    pourquoi: "Ouvrir votre compte et vous aider à démarrer.",
    base: "le contrat (les conditions d’utilisation que vous acceptez).",
    duree:
      "tant que votre compte est ouvert. Si vous restez sur la liste d’attente ou si votre inscription est refusée : trois ans au plus après notre dernier échange.",
  },
  {
    titre: "Votre entreprise",
    quoi: "Ce que vous écrivez dans les Paramètres : adresse, SIRET, assurances, médiateur, IBAN, logo, tarifs, marge. Les membres de votre équipe : leur nom, leur e-mail et leur rôle.",
    pourquoi: "Remplir vos devis et vos factures, et faire travailler votre équipe sur les mêmes projets.",
    base: "le contrat.",
    duree: "tant que votre compte est ouvert. Une invitation d’équipe ne marche plus après 14 jours.",
  },
  {
    titre: "Les notifications, si vous les activez",
    quoi: "Une adresse technique donnée par votre navigateur, qui permet d’envoyer une alerte à votre téléphone.",
    pourquoi: "Vous prévenir d’une signature, d’un rappel ou d’une relance à faire.",
    base: "votre accord, que vous retirez dans les Paramètres ou dans les réglages du téléphone.",
    duree: "jusqu’à ce que le téléphone ne les accepte plus ou que votre compte soit fermé.",
  },
  {
    titre: "Vos avis sur Compyo",
    quoi: "Le texte que vous écrivez, et la capture d’écran si vous en joignez une.",
    pourquoi: "Corriger et améliorer l’application.",
    base: "notre intérêt légitime à améliorer Compyo.",
    duree: "tant que votre compte est ouvert.",
  },
  {
    titre: "Le journal technique",
    quoi: "Les actions préparées par l’IA (laquelle, quand, combien de temps) et les erreurs rencontrées.",
    pourquoi: "Réparer les pannes et éviter les abus.",
    base: "notre intérêt légitime à garder un service qui marche.",
    duree: "tant que votre compte est ouvert.",
  },
  {
    titre: "Les pages vues",
    quoi: "La page, le site d’où vous arrivez (par exemple « Google »), le type d’appareil, le navigateur et le pays. Votre adresse IP n’est pas enregistrée : elle sert à calculer une empreinte qui change chaque jour, pour compter les visiteurs sans les suivre d’un jour à l’autre. Rien n’est compté si votre navigateur demande à ne pas être suivi.",
    pourquoi: "Savoir quelles pages servent.",
    base: "notre intérêt légitime à mesurer la fréquentation. Aucun cookie, aucun prestataire de mesure.",
    duree: "13 mois, puis effacées automatiquement.",
  },
];

const PRESTATAIRES: { nom: string; role: string; ou: string }[] = [
  {
    nom: "Supabase",
    role: "enregistre la base de données, les photos, les logos et les comptes. Envoie les e-mails de connexion (mot de passe oublié, invitation).",
    ou: "Société de Singapour. Données enregistrées dans l’Union européenne, à Stockholm (Suède).",
  },
  {
    nom: "Vercel",
    role: "fait tourner le site et l’application. Voit passer les échanges, dont votre adresse IP.",
    ou: "Société américaine. Les pages qui lisent vos données tournent à Stockholm ; le reste de son réseau est mondial.",
  },
  {
    nom: "Anthropic",
    role: "lit et rédige, quand vous le demandez (voir « Ce que lit l’IA »).",
    ou: "Contrat avec sa société irlandaise, traitement possible aux États-Unis.",
  },
  {
    nom: "Resend",
    role: "envoie les e-mails du service. À chaque inscription, il transmet à Axel le nom, le métier, le téléphone et l’e-mail de la personne inscrite.",
    ou: "États-Unis.",
  },
  {
    nom: "Google (Gmail)",
    role: "reçoit les e-mails que vous nous écrivez et l’annonce des inscriptions.",
    ou: "Société américaine.",
  },
  {
    nom: "Open-Meteo",
    role: "donne la météo du planning. Reçoit seulement le nom de la ville de l’entreprise, sans votre nom ni votre adresse IP.",
    ou: "Suisse.",
  },
  {
    nom: "Le service de notifications de votre navigateur",
    role: "Google, Apple, Mozilla ou Microsoft selon l’appareil. Transporte les alertes, chiffrées.",
    ou: "Selon l’appareil.",
  },
];

function Fiches({ liste }: { liste: Fiche[] }) {
  return (
    <>
      {liste.map((f) => (
        <div key={f.titre} className="grid gap-3">
          <h3>{f.titre}</h3>
          <ul>
            <li>
              <strong>Quoi&nbsp;:</strong> {f.quoi}
            </li>
            <li>
              <strong>Pourquoi&nbsp;:</strong> {f.pourquoi}
            </li>
            <li>
              <strong>Ce qui nous y autorise&nbsp;:</strong> {f.base}
            </li>
            <li>
              <strong>Combien de temps&nbsp;:</strong> {f.duree}
            </li>
          </ul>
        </div>
      ))}
    </>
  );
}

export default function PolitiqueConfidentialitePage() {
  return (
    <LayoutJuridique titre="Politique de confidentialité" misAJour="29 décembre 2026">
      <section>
        <h2>En bref</h2>
        <ul>
          <li>Vos données et celles de vos clients sont enregistrées en Suède.</li>
          <li>Elles ne sont ni vendues, ni utilisées pour de la publicité.</li>
          <li>L&apos;IA ne lit que ce que vous lui donnez à lire, quand vous le demandez.</li>
          <li>
            Pour voir, corriger ou faire effacer vos données&nbsp;:{" "}
            <a href={lienEmail("Mes données")}>{EMAIL_CONTACT}</a>. Réponse en un mois au plus.
          </li>
        </ul>
      </section>

      <section>
        <h2>Qui est responsable</h2>
        <p>
          <strong>Pour les données des artisans</strong> (compte, entreprise, avis)&nbsp;: Axel
          Thfoin, éditeur de Compyo, présenté dans les <a href="/mentions-legales">mentions légales</a>.
        </p>
        <p>
          <strong>Pour les données des clients d&apos;un artisan</strong>&nbsp;: l&apos;artisan.
          C&apos;est lui qui choisit ce qu&apos;il enregistre et pourquoi. Compyo les garde et les
          traite pour lui, en sous-traitant. Les règles sont à l&apos;article 7 des{" "}
          <a href="/cgu#sous-traitance">conditions d&apos;utilisation</a>.
        </p>
        <p>Compyo n&apos;a pas désigné de délégué à la protection des données (DPO).</p>
      </section>

      <section>
        <h2>Si vous êtes artisan</h2>
        <Fiches liste={ARTISANS} />
        <p>
          Un compte resté <strong>deux ans sans connexion</strong> est considéré comme abandonné.
          Nous vous écrivons d&apos;abord&nbsp;; sans réponse, il est effacé.
        </p>
      </section>

      <section id="client-d-un-artisan">
        <h2>Si vous êtes le client d&apos;un artisan</h2>
        <p>
          Votre artisan a pu enregistrer dans Compyo votre nom, votre téléphone, votre e-mail, votre
          adresse, votre message ou sa capture d&apos;écran, des photos du chantier, ses notes, ses
          rendez-vous, vos devis et vos factures.
        </p>
        <p>
          <strong>Si vous répondez à un devis en ligne</strong>, Compyo enregistre aussi votre
          réponse, la date et l&apos;heure, le nom que vous écrivez, votre signature si vous la
          dessinez, votre adresse IP et le type de votre navigateur. C&apos;est la preuve de votre
          accord, gardée avec le devis.
        </p>
        <p>
          <strong>Combien de temps&nbsp;:</strong> tant que l&apos;artisan garde son compte. Il peut
          effacer lui-même les photos, les notes et les rendez-vous. Les devis et les factures ne
          s&apos;effacent pas dans l&apos;application&nbsp;: un professionnel doit garder ses pièces
          comptables dix ans (article L.&nbsp;123-22 du code de commerce).
        </p>
        <p>
          <strong>Pour exercer vos droits, écrivez d&apos;abord à votre artisan.</strong> Si vous
          nous écrivez, nous lui transmettons votre demande et nous l&apos;aidons à y répondre.
        </p>
      </section>

      <section>
        <h2>Ce que lit l&apos;IA</h2>
        <p>
          Compyo utilise l&apos;IA de la société Anthropic (Claude). Elle reçoit seulement ce
          qu&apos;il faut pour l&apos;action que vous demandez&nbsp;:
        </p>
        <ul>
          <li>
            <strong>Créer un projet&nbsp;:</strong> le message du client ou ses captures
            d&apos;écran, avec le nom, le téléphone et l&apos;adresse s&apos;ils y figurent.
          </li>
          <li>
            <strong>Faire le point sur un projet&nbsp;:</strong> la demande et vos notes.
          </li>
          <li>
            <strong>Préparer une réponse&nbsp;:</strong> le nom du client, sa demande et vos notes.
          </li>
          <li>
            <strong>Préparer un devis&nbsp;:</strong> votre métier, la demande et vos notes. Vos
            photos de chantier ne lui sont pas envoyées.
          </li>
          <li>
            <strong>Ranger une note dictée ou un avis&nbsp;:</strong> le texte de la note ou de
            l&apos;avis.
          </li>
        </ul>
        <p>
          Anthropic indique effacer ces contenus sous 30 jours, sauf obligation légale ou abus de son
          service, et ne pas s&apos;en servir pour entraîner ses modèles. L&apos;IA propose&nbsp;:
          c&apos;est vous qui relisez, et rien n&apos;est décidé automatiquement à votre place ni à
          celle de vos clients.
        </p>
        <p>
          <strong>La dictée</strong> est celle de votre téléphone ou de votre navigateur. Votre voix
          est traitée par son fabricant (Google ou Apple, par exemple), selon ses propres
          règles&nbsp;; Compyo ne reçoit que le texte.
        </p>
      </section>

      <section>
        <h2>Chez qui passent les données</h2>
        <ul>
          {PRESTATAIRES.map((p) => (
            <li key={p.nom}>
              <strong>{p.nom}</strong>&nbsp;: {p.role} <em>{p.ou}</em>
            </li>
          ))}
        </ul>
        <p>
          Quand des données sortent de l&apos;Union européenne, elles sont protégées par les clauses
          contractuelles types de la Commission européenne, prévues dans les accords de traitement
          des données de Supabase, Vercel, Anthropic et Resend. La Suisse, elle, est reconnue par la
          Commission comme un pays qui protège assez les données.
        </p>
        <p>
          Quand vous touchez «&nbsp;WhatsApp&nbsp;», «&nbsp;Appeler&nbsp;» ou
          «&nbsp;Itinéraire&nbsp;», votre téléphone ouvre l&apos;application concernée avec le numéro
          ou l&apos;adresse du client. Leurs règles s&apos;appliquent alors.
        </p>
        <p>
          Axel a un accès technique à la base, pour réparer et répondre à vos demandes. Personne
          d&apos;autre chez Compyo.
        </p>
      </section>

      <section>
        <h2>Ce qui reste sur votre appareil</h2>
        <p>
          <strong>Un cookie de connexion</strong> (Supabase), pour rester connecté. Il est
          indispensable&nbsp;: la loi n&apos;impose pas de vous demander votre accord. Aucun cookie de
          publicité ni de mesure d&apos;audience.
        </p>
        <p>
          <strong>Des brouillons et des réglages</strong>, gardés dans le navigateur&nbsp;: le texte
          pas encore enregistré, le mode sombre, les aides déjà vues. Vous les effacez en effaçant
          les données du site dans votre navigateur.
        </p>
      </section>

      <section>
        <h2>Comment elles sont protégées</h2>
        <p>
          Les échanges sont chiffrés, et la base l&apos;est aussi là où elle est enregistrée. Chaque
          entreprise ne voit que ses propres données&nbsp;: c&apos;est la base elle-même qui le
          vérifie, à chaque lecture.
        </p>
        <p>
          Aucun service en ligne ne peut promettre qu&apos;il ne sera jamais piraté. Si une faille
          touche vos données, nous vous prévenons dès que nous le savons. La CNIL est prévenue sous 72
          heures s&apos;il y a un risque pour les personnes, et les personnes concernées le sont aussi
          si ce risque est élevé (articles 33 et 34 du RGPD).
        </p>
      </section>

      <section>
        <h2>Vos droits</h2>
        <p>
          Vous pouvez demander à voir vos données, à les corriger, à les effacer, à les récupérer, à
          limiter leur usage ou à vous y opposer. Écrivez à{" "}
          <a href={lienEmail("Mes données")}>{EMAIL_CONTACT}</a>. Vous avez une réponse en un mois au
          plus&nbsp;; si la demande est compliquée, nous vous le disons dans ce mois et le délai peut
          aller jusqu&apos;à trois mois.
        </p>
        <p>
          <strong>Fermer votre compte&nbsp;:</strong> écrivez-nous depuis l&apos;adresse du compte.
          Enregistrez d&apos;abord vos devis et vos factures en PDF, car vous devez les garder. Votre
          entreprise et ses données sont ensuite effacées, en un mois au plus. Si vous quittez une
          équipe, votre nom est remplacé par «&nbsp;Ancien membre&nbsp;» et ce que vous avez écrit
          pour l&apos;entreprise lui reste.
        </p>
        <p>
          Si la réponse ne vous convient pas, vous pouvez saisir la CNIL&nbsp;:{" "}
          <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">
            cnil.fr/plaintes
          </a>
          .
        </p>
      </section>

      <section>
        <h2>Quand cette page change</h2>
        <p>
          La date est en haut de la page. Si un changement compte pour vous (une nouvelle donnée, un
          nouveau prestataire), nous vous prévenons par e-mail ou dans l&apos;application.
        </p>
      </section>
    </LayoutJuridique>
  );
}

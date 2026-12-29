import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { EMAIL_CONTACT, lienEmail } from "@/lib/contact";
import { LayoutJuridique } from "@/components/marketing/LayoutJuridique";

// 29/12/2026 — réécrites d'après ce que fait le code. L'article 7 tient lieu
// d'accord de sous-traitance (article 28 du RGPD) : l'artisan est responsable
// des données de ses clients, Compyo les traite pour lui.
// Si Compyo devient payant, ces conditions doivent être refaites AVANT.
export const metadata: Metadata = metaPage({
  titre: "Conditions générales d'utilisation",
  description:
    "Les règles d'utilisation de Compyo : bêta gratuite, rôle de l'IA, ce que vérifie l'artisan, données de ses clients, arrêt du service.",
  chemin: "/cgu",
});

export default function CguPage() {
  return (
    <LayoutJuridique titre="Conditions d’utilisation" misAJour="29 décembre 2026">
      <section>
        <h2>En bref</h2>
        <ul>
          <li>Compyo est gratuit et en bêta&nbsp;: il peut y avoir des pannes et des erreurs.</li>
          <li>Compyo prépare, vous relisez, vous envoyez. Ce qui part chez le client est à vous.</li>
          <li>Vos données restent à vous. Gardez une copie de vos devis et de vos factures.</li>
        </ul>
      </section>

      <section>
        <h2>1. Ce que couvrent ces conditions</h2>
        <p>
          Elles s&apos;appliquent à toute personne qui ouvre un compte Compyo ou qui rejoint
          l&apos;équipe d&apos;une entreprise dans Compyo. Vous les acceptez en créant votre compte.
          Compyo est fait pour les professionnels du bâtiment, dans le cadre de leur métier. Son
          éditeur est présenté dans les <a href="/mentions-legales">mentions légales</a>.
        </p>
      </section>

      <section>
        <h2>2. Le prix</h2>
        <p>
          Compyo est gratuit pendant la bêta. Nous ne vous demandons pas de carte bancaire&nbsp;: rien
          ne peut vous être prélevé. Si une offre payante arrive un jour, vous serez prévenu avant, et
          c&apos;est vous qui déciderez de la prendre ou non.
        </p>
      </section>

      <section>
        <h2>3. Votre compte</h2>
        <p>
          La bêta compte 20 places. Tant qu&apos;il en reste, le compte s&apos;ouvre à
          l&apos;inscription. Ensuite, l&apos;inscription met sur une liste d&apos;attente.
        </p>
        <p>
          Donnez des informations exactes et gardez votre mot de passe pour vous. Le propriétaire du
          compte choisit qui entre dans son équipe et peut retirer une personne à tout moment.
        </p>
        <p>
          Vous pouvez arrêter quand vous voulez, sans raison à donner. Nous pouvons fermer un compte
          qui sert à autre chose qu&apos;à votre métier, qui met en danger le service ou qui ne
          respecte pas la loi. Sauf urgence, nous vous écrivons d&apos;abord.
        </p>
      </section>

      <section>
        <h2>4. Une bêta, avec ses limites</h2>
        <ul>
          <li>Des fonctions peuvent changer, apparaître ou disparaître.</li>
          <li>Des pannes, des erreurs ou une perte de données sont possibles.</li>
          <li>Il faut du réseau pour ouvrir vos projets.</li>
        </ul>
        <p>
          <strong>
            Ne faites pas de Compyo le seul endroit où vous gardez vos papiers.
          </strong>{" "}
          Enregistrez en PDF chaque devis signé et chaque facture&nbsp;: la loi vous demande de garder
          vos pièces comptables dix ans, et c&apos;est à vous de le faire.
        </p>
      </section>

      <section>
        <h2>5. L&apos;IA prépare, vous vérifiez</h2>
        <p>
          L&apos;IA lit les messages et les captures que vous lui donnez, propose des réponses et les
          lignes d&apos;un devis. Elle peut se tromper ou oublier quelque chose. Elle ne fixe aucun
          prix&nbsp;: les montants viennent d&apos;un calcul fait avec vos tarifs, ou avec des tarifs
          de référence que vous ajustez.
        </p>
        <p>
          <strong>
            Relisez toujours avant d&apos;envoyer&nbsp;: les lignes, les quantités, les prix, la TVA
            et les mentions obligatoires.
          </strong>{" "}
          Rien ne part chez votre client sans que vous appuyiez vous-même. Le devis, la facture ou le
          message envoyé est le vôtre, et vous en répondez devant votre client et l&apos;administration.
        </p>
        <p>
          Compyo ne remplace ni un comptable, ni un conseil juridique, et n&apos;est pas une
          plateforme agréée pour la facturation électronique.
        </p>
      </section>

      <section>
        <h2>6. La signature en ligne</h2>
        <p>
          Quand un client accepte un devis en ligne, Compyo garde son nom, la date et l&apos;heure,
          son adresse IP, le type de son navigateur et sa signature s&apos;il la dessine. C&apos;est
          une signature électronique simple&nbsp;: Compyo ne contrôle pas l&apos;identité de la
          personne qui signe. Pour un gros chantier, vous pouvez aussi faire signer le devis sur
          papier.
        </p>
      </section>

      <section id="sous-traitance">
        <h2>7. Les données de vos clients</h2>
        <p>
          Pour les données de vos clients, <strong>vous êtes le responsable</strong> et Compyo est
          votre sous-traitant, au sens de l&apos;article 28 du RGPD. Cet article 7 est notre accord
          sur ce point.
        </p>
        <h3>Ce que nous traitons</h3>
        <p>
          Les coordonnées de vos clients, leurs demandes, les photos, les notes, les rendez-vous, les
          devis, les signatures et les factures, pour vous permettre de suivre vos chantiers, tant que
          votre compte est ouvert.
        </p>
        <h3>De votre côté</h3>
        <p>
          Vous n&apos;enregistrez que ce qui sert au chantier et que vous avez le droit
          d&apos;utiliser. Vous dites à vos clients que vous vous servez de Compyo. N&apos;y mettez pas
          d&apos;informations sensibles, sur la santé par exemple.
        </p>
        <h3>De notre côté</h3>
        <ul>
          <li>Nous n&apos;utilisons ces données que pour faire marcher Compyo, selon vos actions.</li>
          <li>Elles restent confidentielles, et protégées comme l&apos;explique la politique de confidentialité.</li>
          <li>
            Les prestataires qui les traitent avec nous sont dans la{" "}
            <a href="/politique-de-confidentialite">politique de confidentialité</a>. Vous les
            acceptez. Si l&apos;un change, nous vous prévenons avant, et vous pouvez refuser en
            fermant votre compte.
          </li>
          <li>Si un client demande à voir, corriger ou effacer ses données, nous vous aidons à répondre.</li>
          <li>Si une faille touche ces données, nous vous prévenons dès que nous le savons, avec ce que nous savons.</li>
          <li>Quand vous fermez votre compte, nous les effaçons en un mois au plus.</li>
          <li>Si vous nous le demandez, nous vous expliquons comment nous respectons ces points.</li>
        </ul>
      </section>

      <section>
        <h2>8. À qui appartient quoi</h2>
        <p>
          Ce que vous enregistrez dans Compyo est à vous. Vous nous laissez seulement le garder et le
          traiter pour faire marcher l&apos;application. Le nom, le logo, le dessin et le code de
          Compyo restent à son éditeur.
        </p>
      </section>

      <section>
        <h2>9. Ce dont nous répondons</h2>
        <p>
          Nous faisons de notre mieux pour que Compyo marche et que vos données soient protégées.
          Comme le service est gratuit et en bêta, nous ne garantissons pas qu&apos;il soit toujours
          disponible ni sans erreur, et nous ne répondons pas d&apos;un document envoyé sans avoir été
          relu. Rien ici n&apos;écarte une responsabilité que la loi interdit d&apos;écarter.
        </p>
      </section>

      <section>
        <h2>10. Si Compyo s&apos;arrête ou change</h2>
        <p>
          Si Compyo devait s&apos;arrêter, vous seriez prévenu par e-mail au moins 30 jours avant,
          pour avoir le temps d&apos;enregistrer vos devis et vos factures. Vos données seraient
          ensuite effacées.
        </p>
        <p>
          Si ces conditions changent sur un point important, nous vous prévenons par e-mail ou dans
          l&apos;application. Vous pouvez alors continuer, ou fermer votre compte.
        </p>
      </section>

      <section>
        <h2>11. En cas de désaccord</h2>
        <p>
          Écrivez-nous d&apos;abord&nbsp;:{" "}
          <a href={lienEmail("Conditions d'utilisation")}>{EMAIL_CONTACT}</a>. Le droit français
          s&apos;applique.
        </p>
      </section>
    </LayoutJuridique>
  );
}

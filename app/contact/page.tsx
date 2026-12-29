import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import Link from "@/components/marketing/site/Lien";
import { Page, Questions, Section, Tete } from "@/components/marketing/site/Page";
import { EMAIL_CONTACT, lienEmail } from "@/lib/contact";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Contact",
  description:
    "Une question sur Compyo ? Écrivez directement à Axel : chaque message est lu. Réponses aux questions les plus fréquentes sur la bêta.",
  chemin: "/contact",
});

const FAQ = [
  {
    question: "Compyo est-il déjà disponible ?",
    reponse:
      "Oui, en bêta gratuite : 20 places, et le compte s’ouvre dès l’inscription. Quand les places sont prises, l’inscription met sur une liste d’attente. Voir la page Bêta pour comprendre pourquoi.",
  },
  {
    question: "Combien de temps pour avoir accès ?",
    reponse:
      "Tout de suite, tant qu’il reste des places : votre espace s’ouvre dès que vous avez créé votre compte. Une vraie personne vous écrit ensuite pour vous aider à démarrer.",
  },
  {
    question: "Mes données sont-elles en sécurité ?",
    reponse:
      "Chaque entreprise ne voit que ses propres données, hébergées en Europe et chiffrées. Le détail est sur la page « Vos données », en bas du site.",
  },
  {
    question: "Compyo remplace-t-il l’artisan dans la préparation des devis ?",
    reponse:
      "Non. L’IA propose les postes, un calcul fixe donne les prix à partir de vos tarifs, et rien ne part chez le client sans votre validation.",
  },
];

export default function ContactPage() {
  return (
    <Page appel={false}>
      <Tete
        titre="Nous écrire"
        texte="Chaque message est lu, et vous aurez une vraie réponse. Compyo est un petit projet en bêta, pas une grosse équipe de support."
      >
        <div className="k-actions">
          <a className="k-bouton" href={lienEmail("Question sur Compyo")}>
            Écrire un e-mail
          </a>
        </div>
        <p className="k-aide">{EMAIL_CONTACT}</p>
      </Tete>
      <Section
        titre="La réponse est peut-être ici"
        id="questions"
        intro={
          <>
            Une question juridique&nbsp;? <Link href="/mentions-legales">Mentions légales</Link>,{" "}
            <Link href="/politique-de-confidentialite">confidentialité</Link> et <Link href="/cgu">CGU</Link>.
          </>
        }
      >
        <Questions liste={FAQ} />
      </Section>
    </Page>
  );
}

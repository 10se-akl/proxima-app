import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import Link from "next/link";
import { Moment, PageFil, Questions, TitrePage } from "@/components/marketing/fil/Fil";
import { EMAIL_CONTACT, lienEmail } from "@/lib/contact";

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Contact",
  description:
    "Une question sur Compyo ? Écrivez directement à l'équipe — chaque message est lu. Réponses aux questions les plus fréquentes sur la bêta.",
  chemin: "/contact",
});

const FAQ = [
  {
    question: "Compyo est-il déjà disponible ?",
    reponse:
      "Oui, en bêta gratuite : 20 places, et le compte s'ouvre dès l'inscription. Quand les places sont prises, l'inscription met sur une liste d'attente. Voir la page Bêta pour comprendre pourquoi.",
  },
  {
    question: "Combien de temps pour avoir accès ?",
    reponse:
      "Tout de suite, tant qu'il reste des places : votre espace s'ouvre dès que vous avez créé votre compte. Une vraie personne vous écrit ensuite pour vous aider à démarrer.",
  },
  {
    question: "Mes données sont-elles en sécurité ?",
    reponse:
      "Oui — chaque entreprise ne voit que ses propres données, hébergées en Europe et chiffrées. Le détail complet est sur la page Fonctionnalités, section Sécurité & confidentialité.",
  },
  {
    question: "Compyo remplace-t-il l'artisan dans la préparation des devis ?",
    reponse:
      "Non. L'IA propose les postes, mais un moteur de calcul déterministe fixe les prix — jamais l'inverse — et rien n'est envoyé au client sans validation de l'artisan.",
  },
];

export default function ContactPage() {
  return (
    <PageFil appel={false}>
      <TitrePage question="Je peux vous écrire ?" reponse="Oui. Chaque message est lu.">
        <p className="fil-accroche">
          Compyo est un petit projet en bêta, pas une grosse équipe de support. Vous aurez une vraie réponse.
        </p>
        <div className="fil-aller">
          <a className="fil-bouton" href={lienEmail("Question sur Compyo")}>
            Écrire un e-mail
          </a>
          <span className="fil-petit">{EMAIL_CONTACT}</span>
        </div>
      </TitrePage>

      <section className="fil-section fil-cadre" aria-labelledby="titre-faq">
        <Moment id="titre-faq">La réponse est peut-être déjà ici</Moment>
        <Questions liste={FAQ} />
        <p style={{ marginTop: 28 }}>
          Une question juridique&nbsp;? <Link href="/mentions-legales">Mentions légales</Link>,{" "}
          <Link href="/politique-de-confidentialite">confidentialité</Link> et <Link href="/cgu">CGU</Link>.
        </p>
      </section>
    </PageFil>
  );
}

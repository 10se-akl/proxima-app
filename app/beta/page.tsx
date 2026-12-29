import type { Metadata } from "next";
import Link from "@/components/marketing/site/Lien";
import { metaPage } from "@/lib/seo";
import { Fiche, INSCRIPTION, Ligne, Page, Section, Tete } from "@/components/marketing/site/Page";
import { VotesIdees } from "@/components/marketing/site/VotesIdees";
import { IDEES_VOTEES } from "@/lib/ideesVotees";

export const metadata: Metadata = metaPage({
  titre: "La bêta gratuite",
  description:
    "Pourquoi Compyo se construit en bêta gratuite, avec 20 places pour les premiers artisans, et comment créer son compte.",
  chemin: "/beta",
});

// ============================================================
// /beta — ce que veut dire « bêta », sans le
// cacher. Le vote sur les idées à venir était sur l'accueil : il est ici,
// à côté de « votre avis compte ».
// ============================================================
export default function BetaPage() {
  return (
    <Page>
      <Tete
        titre="Gratuit pendant la bêta"
        texte="Sans carte bancaire : rien ne peut être prélevé, et il n’y a rien à résilier. Le prix sera annoncé avant la fin de la bêta, et vous déciderez à ce moment-là."
      >
        <div className="k-actions">
          <Link className="k-bouton" href={INSCRIPTION}>
            Essayer gratuitement
          </Link>
        </div>
        <p className="k-aide">20&nbsp;places. Ensuite, une liste d’attente.</p>
      </Tete>

      <Fiche>
        <Ligne titre="Pourquoi une bêta ?">
          <p>
            Pour construire avec de vrais artisans, plutôt que deviner seul. Ce qui semble une bonne idée sur le papier
            ne tient pas toujours sur un chantier.
          </p>
        </Ligne>
        <Ligne titre="Pourquoi seulement 20 places ?">
          <p>
            Pour écouter chacun. Chaque nouvel inscrit est vu par une vraie personne, qui lui écrit pour l’aider à
            démarrer. Quand les 20&nbsp;places sont prises, l’inscription met sur une liste d’attente.
          </p>
        </Ligne>
        <Ligne titre="C’est fini, comme produit ?">
          <p>
            Non. Des écrans peuvent changer d’une semaine à l’autre, et tout n’est pas encore parfaitement
            rodé. Si vous cherchez un outil qui ne bouge plus, ce n’est peut-être pas encore le bon moment.
          </p>
        </Ligne>
        <Ligne titre="Comment je m’inscris ?">
          <p>
            Votre nom, votre métier, votre téléphone, votre email et un mot de passe. S’il reste une place, votre
            espace s’ouvre aussitôt. Sinon, vous êtes prévenu par email dès que votre compte s’ouvre.
          </p>
        </Ligne>
      </Fiche>

      <Section
        titre="Trois idées, votre avis"
        id="idees"
        intro="Elles n’existent pas encore dans Compyo. Un appui pour nous dire si elles vous serviraient, sans nom ni e-mail."
      >
        <VotesIdees idees={IDEES_VOTEES} />
      </Section>
    </Page>
  );
}

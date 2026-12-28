import type { Metadata } from "next";
import Link from "@/components/marketing/fil/Lien";
import { metaPage } from "@/lib/seo";
import { INSCRIPTION, Longue, Longues, PageFil, Plan, TitrePage } from "@/components/marketing/fil/Fil";
import { VotesIdees } from "@/components/marketing/fil/VotesIdees";
import { IDEES_VOTEES } from "@/lib/ideesVotees";

export const metadata: Metadata = metaPage({
  titre: "La bêta gratuite",
  description:
    "Pourquoi Compyo se construit en bêta gratuite, avec 20 places pour les premiers artisans, et comment créer son compte.",
  chemin: "/beta",
});

// ============================================================
// /beta (« Le fil », 28/12/2026) — ce que veut dire « bêta », sans le
// cacher. Le vote sur les idées à venir était sur l'accueil : il est ici,
// à côté de « votre avis compte ».
// ============================================================
export default function BetaPage() {
  return (
    <PageFil>
      <TitrePage question="C’est gratuit, vraiment ?" reponse="Oui, pendant la bêta.|20 places.">
        <p className="fil-accroche">
          Sans carte bancaire. Le prix sera annoncé avant la fin de la bêta&nbsp;: vous déciderez à ce moment-là.
        </p>
        <div className="fil-aller">
          <Link className="fil-bouton" href={INSCRIPTION}>
            Essayer gratuitement
          </Link>
        </div>
      </TitrePage>

      <div className="fil-duo egal">
        <Plan de="compyo">
          <div className="fil-dans">
            <p className="fil-chiffre">0&nbsp;€</p>
            <p className="fil-moyen">Pendant toute la bêta. Rien à résilier&nbsp;: sans carte, rien ne peut être prélevé.</p>
          </div>
        </Plan>
        <Plan de="client">
          <div className="fil-dans">
            <p className="fil-chiffre">20</p>
            <p className="fil-moyen">places, pas une de plus. Ensuite, une liste d’attente.</p>
          </div>
        </Plan>
      </div>

      <Longues>
        <Longue question="Pourquoi une bêta ?">
          <p>
            Pour construire avec de vrais artisans, plutôt que deviner seul. Ce qui semble une bonne idée sur le papier
            ne tient pas toujours sur un chantier.
          </p>
        </Longue>
        <Longue question="Pourquoi seulement 20 places ?">
          <p>
            Pour écouter chacun. Chaque nouvel inscrit est vu par une vraie personne, qui lui écrit pour l’aider à
            démarrer. Quand les 20&nbsp;places sont prises, l’inscription met sur une liste d’attente.
          </p>
        </Longue>
        <Longue question="C’est fini, comme produit ?">
          <p>
            Non. Des écrans peuvent changer d’une semaine à l’autre, et tout n’est pas encore parfaitement
            rodé. Si vous cherchez un outil qui ne bouge plus, ce n’est peut-être pas encore le bon moment.
          </p>
        </Longue>
        <Longue question="Comment je m’inscris ?">
          <p>
            Votre nom, votre métier, votre téléphone, votre email et un mot de passe. S’il reste une place, votre
            espace s’ouvre aussitôt. Sinon, vous êtes prévenu par email dès que votre compte s’ouvre.
          </p>
        </Longue>
      </Longues>

      <section className="fil-section" aria-labelledby="titre-idees">
        <div style={{ paddingInline: "var(--fil-px)" }}>
          <h2 id="titre-idees" className="fil-h2">
            Pas encore dans Compyo. Vous en pensez quoi&nbsp;?
          </h2>
          <p style={{ marginTop: 14, maxWidth: "34em" }}>
            Ces trois idées n’existent pas encore. Un appui pour nous dire si elles vous serviraient, sans nom ni e-mail.
          </p>
        </div>
        <VotesIdees idees={IDEES_VOTEES} />
      </section>
    </PageFil>
  );
}

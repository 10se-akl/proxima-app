import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Ecran, Etape, Etapes, Page, Photo, Tete } from "@/components/marketing/site/Page";

export const metadata: Metadata = metaPage({
  titre: "Comment ça fonctionne",
  description:
    "Qui fait quoi, du premier message du client à la facture : ce que le client écrit, ce que Compyo prépare, ce que vous envoyez.",
  chemin: "/comment-ca-fonctionne",
});

// ============================================================
// /comment-ca-fonctionne — qui fait quoi, du premier appel à la fin du
// chantier, dans l'ordre où ça se passe.
// ============================================================
export default function CommentCaFonctionnePage() {
  return (
    <Page>
      <Tete
        titre="Comment ça marche"
        texte="Votre client écrit, Compyo prépare, vous envoyez. Voici qui fait quoi, du premier message à la facture."
      />
      <div className="k-cadre k-suite">
        <Etapes>
          <Etape
            niveau="h2"
            quand="Le premier contact"
            titre="Le client écrit, comme d’habitude"
            texte="Il écrit ou il appelle : rien à installer de son côté. Vous collez son message ou vous dictez une note, et le projet est prêt avec son nom, son adresse et son besoin. Vous relisez avant de créer."
          >
            <Ecran
              nom="nouveau-coller"
              prioritaire
              alt="Écran de Compyo : « Coller un message », avec le message d’un client et le bouton « Préparer le projet »."
            />
          </Etape>
          <Etape
            niveau="h2"
            quand="Sur le chantier"
            titre="Vous dictez, Compyo range"
            texte="Vous prenez vos photos et vous dictez en sortant, pendant que tout est frais. S’il manque une mesure, un matériau ou un accès à confirmer, c’est repéré avant le devis."
          >
            <Photo nom="chantier" grand={1000} cadrage="50% 40%" alt="Un artisan en salopette rouge, au travail devant un mur." />
          </Etape>
          <Etape
            niveau="h2"
            quand="Le devis, puis la facture"
            titre="Les postes sont là, avec vos prix"
            texte="Les montants viennent d’un calcul fixe fondé sur vos tarifs, jamais d’une estimation. Ensuite, chacun fait sa part."
          >
            <dl className="k-carte k-roles">
              <div>
                <dt>Vous</dt>
                <dd>Vous corrigez, vous envoyez.</dd>
              </div>
              <div>
                <dt>Le client</dt>
                <dd>Il signe au doigt, sur son téléphone.</dd>
              </div>
              <div>
                <dt>Compyo</dt>
                <dd>La facture reprend le devis. Rien à retaper.</dd>
              </div>
            </dl>
          </Etape>
          <Etape
            niveau="h2"
            quand="Deux ans plus tard"
            titre="Il vous rappelle, tout est là"
            texte="Messages, photos, notes et devis sont restés dans son projet."
          >
            <div className="k-carte">
              <div className="k-bloc">
                <p className="k-qui">Le même client</p>
                <p>Bonjour, vous vous souvenez de moi&nbsp;?</p>
              </div>
              <div className="k-bloc">
                <p className="k-qui">Dans Compyo</p>
                <p>Son projet, avec ce qui a été fait, quand, et à quel prix.</p>
              </div>
            </div>
          </Etape>
        </Etapes>
      </div>
    </Page>
  );
}

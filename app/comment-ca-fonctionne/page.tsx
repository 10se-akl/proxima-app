import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Ecran, PageFil, Photo, Plan, Scene, TitrePage } from "@/components/marketing/fil/Fil";

export const metadata: Metadata = metaPage({
  titre: "Comment ça fonctionne",
  description:
    "Qui fait quoi, du premier message du client à la facture : ce que le client écrit, ce que Compyo prépare, ce que vous envoyez.",
  chemin: "/comment-ca-fonctionne",
});

// ============================================================
// /comment-ca-fonctionne (« Le fil », 28/12/2026) — qui fait quoi, du
// premier appel à la fin du chantier. La couleur de chaque bulle EST
// l'explication : gris, le client ; contour, vous sur le chantier ; jaune,
// ce que Compyo prépare ; vert, ce que vous envoyez.
// ============================================================
export default function CommentCaFonctionnePage() {
  return (
    <PageFil>
      <TitrePage question="Comment ça marche ?" reponse="Chacun fait sa part." />

      {/* La légende de tout le site, et de l'application : trois couleurs. */}
      <div className="fil-duo trois legende">
        <Plan de="client">
          <div className="fil-dans">
            <p className="fil-grand">Gris</p>
            <p>C’est votre client.</p>
          </div>
        </Plan>
        <Plan de="compyo">
          <div className="fil-dans">
            <p className="fil-grand">Jaune</p>
            <p>C’est prêt. Compyo l’a préparé.</p>
          </div>
        </Plan>
        <Plan de="vous">
          <div className="fil-dans">
            <p className="fil-grand">Vert</p>
            <p>C’est vous qui l’envoyez.</p>
          </div>
        </Plan>
      </div>

      <Scene quand="Le premier contact">
        <div className="fil-duo">
          <Plan de="client">
            <div className="fil-dans">
              <span className="fil-qui">Le client</span>
              <p className="fil-grand">Il écrit ou il appelle, comme d’habitude.</p>
              <p>Rien à installer de son côté.</p>
            </div>
          </Plan>
          <Plan de="compyo">
            <div className="fil-cote">
              <div className="fil-dans">
                <span className="fil-qui">Compyo</span>
                <h2 className="fil-moyen">Le projet est prêt, avec le bon client.</h2>
                <p>
                  Vous collez le message ou vous dictez une note. Nom, adresse, besoin&nbsp;: vous relisez avant de
                  créer.
                </p>
              </div>
              {/* Sur téléphone, la phrase suffit : la page doit rester courte. */}
              <div className="hidden min-[900px]:block">
                <Ecran
                  nom="nouveau-coller"
                  alt="Écran de Compyo : « Coller un message », avec le message d’un client et le bouton « Préparer le projet »."
                />
              </div>
            </div>
          </Plan>
        </div>
      </Scene>

      <Scene quand="Sur le chantier">
        <div className="fil-duo inverse">
          <div className="fil-colonne">
            <Plan de="note">
              <div className="fil-dans">
                <span className="fil-qui">Vous</span>
                <p className="fil-moyen">Vous prenez vos photos et vous dictez en sortant, pendant que tout est frais.</p>
              </div>
            </Plan>
            <Plan de="compyo">
              <div className="fil-dans">
                <span className="fil-qui">Compyo</span>
                <h2 className="fil-grand">Tout est rangé. Et il voit ce qui manque.</h2>
                <p>Une mesure, un matériau, un accès à confirmer&nbsp;: c’est repéré avant le devis.</p>
              </div>
            </Plan>
          </div>
          <Photo nom="chantier" grand={1000} droite cadrage="50% 40%" alt="Un artisan en salopette rouge, au travail devant un mur." />
        </div>
      </Scene>

      <Scene quand="Le devis, puis la facture">
        <Plan de="compyo">
          <div className="fil-dans">
            <span className="fil-qui">Compyo</span>
            <h2 className="fil-grand">Les postes sont là, avec vos prix.</h2>
            <p>Les montants viennent d’un calcul fixe fondé sur vos tarifs, jamais d’une estimation.</p>
          </div>
        </Plan>
        <div className="fil-duo egal">
          <Plan de="vous">
            <div className="fil-dans">
              <span className="fil-qui">Vous</span>
              <h2 className="fil-grand">Vous corrigez, vous envoyez.</h2>
            </div>
          </Plan>
          <Plan de="client">
            <div className="fil-dans">
              <span className="fil-qui">Le client</span>
              <p className="fil-grand">Il signe au doigt, sur son téléphone.</p>
            </div>
          </Plan>
        </div>
        <Plan de="compyo">
          <h2 className="fil-grand">La facture reprend le devis. Rien à retaper.</h2>
        </Plan>
      </Scene>

      <Scene quand="Deux ans plus tard">
        <div className="fil-duo egal">
          <Plan de="client">
            <div className="fil-dans">
              <span className="fil-qui">Le même client</span>
              <p className="fil-grand">Bonjour, vous vous souvenez de moi&nbsp;?</p>
            </div>
          </Plan>
          <Plan de="compyo">
            <div className="fil-dans">
              <h2 className="fil-geant">Oui.</h2>
              <p className="fil-moyen">Messages, photos, notes et devis sont restés dans son projet.</p>
            </div>
          </Plan>
        </div>
      </Scene>
    </PageFil>
  );
}

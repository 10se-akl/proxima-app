import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Bulle, Dit, Ecran, Fil, Moment, PageFil, TitrePage } from "@/components/marketing/fil/Fil";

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
      <TitrePage question="Comment ça marche ?" reponse="Chacun fait sa part.">
        <p className="fil-accroche">
          Gris, c’est votre client. Jaune, ce que Compyo prépare. Vert, ce que vous envoyez.
        </p>
      </TitrePage>

      <Fil etiquette="Un chantier, étape par étape">
        <Moment>Le premier contact</Moment>
        <Bulle de="client" qui="Le client">
          <Dit>Il écrit ou il appelle, comme d’habitude. Rien à installer de son côté.</Dit>
        </Bulle>
        <Bulle
          de="compyo"
          qui="Compyo"
          ecran={
            <Ecran
              nom="nouveau-choix"
              format="fin"
              alt="Écran de Compyo, nouveau projet : coller un message, envoyer une photo ou une capture, ou écrire soi-même."
            />
          }
        >
          <h2>Le projet est prêt, avec le bon client.</h2>
          <p>Vous collez le message ou vous dictez une note. Nom, adresse, besoin&nbsp;: vous relisez avant de créer.</p>
        </Bulle>

        <Moment>Sur le chantier</Moment>
        <Bulle de="note" qui="Vous">
          <p>Vous prenez vos photos et vous dictez en sortant, pendant que tout est frais.</p>
        </Bulle>
        <Bulle de="compyo" qui="Compyo" large>
          <h2>Tout est rangé. Et il voit ce qui manque.</h2>
          <p>Une mesure, un matériau, un accès à confirmer&nbsp;: c’est repéré avant le devis.</p>
        </Bulle>

        <Moment>Le devis, puis la facture</Moment>
        <Bulle de="compyo" qui="Compyo" large>
          <h2>Les postes sont proposés, avec vos prix.</h2>
          <p>Les montants viennent d’un calcul fixe fondé sur vos tarifs, jamais d’une estimation.</p>
        </Bulle>
        <Bulle de="vous" qui="Vous">
          <h2>Vous corrigez, vous envoyez.</h2>
        </Bulle>
        <Bulle de="client" qui="Le client">
          <Dit>Il signe au doigt, sur son téléphone.</Dit>
        </Bulle>
        <Bulle de="compyo" qui="Compyo" large>
          <h2>La facture reprend le devis. Rien à retaper.</h2>
        </Bulle>

        <Moment>Deux ans plus tard</Moment>
        <Bulle de="client" qui="Le même client">
          <Dit>Bonjour, vous vous souvenez de moi&nbsp;?</Dit>
        </Bulle>
        <Bulle de="compyo" qui="Compyo" large>
          <h2>Oui. Messages, photos, notes et devis sont restés dans son projet.</h2>
        </Bulle>
      </Fil>
    </PageFil>
  );
}

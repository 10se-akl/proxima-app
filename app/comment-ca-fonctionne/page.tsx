import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Bulle, Dit, Ecran, Fil, Moment, PageFil, TitrePage } from "@/components/marketing/fil/Fil";

export const metadata: Metadata = metaPage({
  titre: "Comment ça fonctionne",
  description:
    "Du premier appel du client à la fin du chantier : le parcours d'un projet avec Compyo, étape par étape, de la note dictée au devis signé.",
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
          Gris, c&apos;est votre client. Jaune, ce que Compyo prépare. Vert, ce que vous envoyez.
        </p>
      </TitrePage>

      <Fil etiquette="Un chantier, étape par étape">
        <Moment>Le premier contact</Moment>
        <Bulle de="client" qui="Le client">
          <Dit>Il appelle ou il écrit, comme d&apos;habitude. Rien à installer de son côté.</Dit>
        </Bulle>
        <Bulle de="note" qui="Vous">
          <p>Vous collez son message, ou vous dictez une note.</p>
        </Bulle>
        <Bulle
          de="compyo"
          qui="Compyo"
          ecran={
            <Ecran
              nom="nouveau-choix"
              alt="Écran de Compyo, nouveau projet : coller un message, envoyer une photo ou une capture, ou écrire soi-même."
            />
          }
        >
          <h2>Le projet est prêt, avec le bon client.</h2>
          <p>Nom, adresse, besoin&nbsp;: vous relisez avant de créer. Rien à ressaisir.</p>
        </Bulle>

        <Moment>Sur le chantier</Moment>
        <Bulle de="note" qui="Vous">
          <p>Vous prenez vos photos et vous dictez en sortant, pendant que tout est frais.</p>
        </Bulle>
        <Bulle de="compyo" qui="Compyo" large>
          <h2>Tout est rangé dans ce projet. Et il voit ce qui manque.</h2>
          <p>
            Une mesure, un choix de matériau, un accès à confirmer&nbsp;: il le repère dans la demande et vos notes,
            avant le devis.
          </p>
        </Bulle>

        <Moment>Le devis</Moment>
        <Bulle
          de="compyo"
          qui="Compyo"
          ecran={
            <Ecran
              nom="devis-ia"
              hauteur={392}
              format="bas"
              alt="Écran de Compyo : un projet pas encore chiffré, avec le bouton « Préparer le devis » et la mention « Vous relisez avant l’envoi »."
            />
          }
        >
          <h2>Les postes sont proposés.</h2>
          <p>Les prix viennent d&apos;un calcul fixe fondé sur vos tarifs, jamais d&apos;une estimation.</p>
        </Bulle>
        <Bulle de="vous" qui="Vous">
          <h2>Vous corrigez, vous envoyez.</h2>
        </Bulle>
        <Bulle de="client" qui="Le client">
          <Dit>Il signe au doigt, sur son téléphone.</Dit>
        </Bulle>

        <Moment>Les travaux, puis la facture</Moment>
        <Bulle
          de="compyo"
          qui="Compyo"
          ecran={
            <Ecran
              nom="planning-planifier"
              alt="Écran de Compyo : planifier un rendez-vous, avec la date, l’heure et le projet du client."
            />
          }
        >
          <h2>Un seul planning, et une facture qui reprend le devis.</h2>
          <p>Un créneau pris ne peut pas l&apos;être deux fois. Acompte, solde et avoir se suivent.</p>
        </Bulle>
        <Bulle de="vous" qui="Vous">
          <h2>Vous envoyez la facture.</h2>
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

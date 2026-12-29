import Link from "@/components/marketing/fil/Lien";
import { fr } from "./fr";
import { Echange, Ecran, PageFil, Plan, TitrePage } from "./Fil";

// ============================================================
// « Ce que ça fait » (/fonctionnalites). Chaque fonction part de ce que
// l'artisan dirait (gris), puis de ce que Compyo prépare (jaune) ; le reste
// tient dans une fiche technique, comme celle d'un outil. À la fin, ce que
// Compyo ne fait pas, dit franchement.
//
// Les ancres #import, #notes-vocales, #devis, #factures, #planning et
// #aujourdhui sont gardées : d'autres pages y renvoient. Chaque phrase
// décrit une fonction qui existe dans l'application ; en retirer une de
// l'application, c'est la retirer ici.
// ============================================================

type Fonction = {
  id: string;
  dit: string;
  titre: string;
  texte: string;
  points: string[];
  ecran: { nom: string; alt: string; hauteur?: number; format?: "coupe" | "fin" | "bas" };
};

const FONCTIONS: Fonction[] = [
  {
    id: "import",
    dit: "Les messages arrivent de partout, et j’en perds.",
    titre: "Un message devient un projet.",
    texte:
      "Vous partagez ou collez le SMS, le WhatsApp ou une capture d’écran. Compyo retrouve le client, le besoin et l’adresse. Vous relisez avant de créer.",
    points: [
      "Un client déjà connu est reconnu à son numéro.",
      "Un « bien reçu » est prêt : vous l’envoyez de votre téléphone.",
    ],
    ecran: {
      nom: "nouveau-coller",
      alt: "Écran de Compyo : « Coller un message », avec le message d’un client et le bouton « Préparer le projet ».",
    },
  },
  {
    id: "notes-vocales",
    dit: "Sur le chantier, je n’ai pas les mains pour écrire.",
    titre: "Vous dictez, Compyo écrit.",
    texte: "Les notes et les photos se rangent dans le bon chantier, par date.",
    points: [
      "Un rappel en un appui : demain 8 h, lundi, ou la date de votre choix.",
      "Appeler, écrire au client, lancer l’itinéraire : un bouton chacun.",
    ],
    ecran: {
      nom: "fiche-note",
      format: "fin",
      alt: "Écran de Compyo : une note sur un chantier, avec le bouton « Dicter » et les rappels « Demain 8 h » et « Lundi 8 h ».",
    },
  },
  {
    id: "devis",
    dit: "Je fais mes devis le soir, de mémoire.",
    titre: "Compyo propose les lignes. Les prix, c’est vous.",
    texte:
      "Il part de la demande et de vos notes. Les prix viennent de vos tarifs, ou d’un tarif de référence que vous ajustez. Les totaux suivent un calcul fixe.",
    points: [
      "TVA à 20, 10 ou 5,5 %, ou franchise de TVA.",
      "Les mentions obligatoires sont contrôlées avant l’envoi.",
      "Le client signe en ligne, au doigt, sur son téléphone.",
    ],
    ecran: {
      nom: "devis-ia",
      hauteur: 622,
      format: "bas",
      alt: "Écran de Compyo : « Visite prévue », sur un projet pas encore chiffré, le bouton « Préparer le devis » et la mention « Vous relisez avant l’envoi ».",
    },
  },
  {
    id: "factures",
    dit: "Relancer, je n’aime pas. Du coup je ne le fais pas.",
    titre: "La relance est prête. La facture aussi.",
    texte:
      "Un devis reste sans réponse : une relance est prête au bout de 5 jours, puis de 10. C’est vous qui êtes prévenu, jamais le client.",
    points: [
      "Facture d’acompte, de solde et avoir, avec une numérotation continue.",
      "Rappel de paiement déjà rédigé, que vous envoyez vous-même.",
      "Export pour votre comptable.",
    ],
    ecran: {
      nom: "devis-relance",
      hauteur: 978,
      format: "bas",
      alt: "Écran de Compyo : « Devis sans réponse, envoyé il y a 7 jours », avec le bouton « Préparer une relance ».",
    },
  },
  {
    id: "planning",
    dit: "J’ai déjà pris deux rendez-vous à la même heure.",
    titre: "Compyo vous arrête avant.",
    texte: "Rendez-vous et chantiers sont au même endroit.",
    points: [
      "Pluie ou vent fort dans votre ville : les chantiers dehors sont signalés.",
      "« Prévenir le client » : le message est prêt, vous l’envoyez.",
    ],
    ecran: {
      nom: "planning-semaine",
      alt: "Écran de Compyo : le planning jour par jour, avec les trois rendez-vous d’aujourd’hui en noir, puis ceux de demain.",
    },
  },
  {
    id: "aujourdhui",
    dit: "Le matin, je ne sais jamais par quoi commencer.",
    titre: "Tout est sur un seul écran.",
    texte: "Le rendez-vous en cours, ce qui reste à encaisser, les devis à relancer et vos rappels.",
    points: [
      "Le mois en trois chiffres : signé, encaissé, à encaisser.",
      "À deux ou en équipe : chacun son accès, au téléphone ou à l’ordinateur, et les mêmes projets.",
    ],
    ecran: {
      nom: "journee-maintenant",
      hauteur: 2000,
      format: "fin",
      alt: "Écran de Compyo : « Aujourd’hui », avec le prochain rendez-vous en grand, 10 h chez M. Bernard, et le bouton « Y aller ».",
    },
  },
];

const FICHE: Array<[string, string]> = [
  ["Métiers", "17, et la rénovation. Les questions à poser avant de chiffrer changent de l’un à l’autre."],
  ["Postes fréquents", "Compyo retient ce que vous chiffrez souvent, avec votre prix."],
  ["Devis express", "À remplir à la main, pour un dépannage chiffré sur place."],
  ["Oublis", "Dépose, protection, évacuation : proposés, jamais ajoutés tout seuls."],
  ["Rappel d’entretien", "Dans 3, 6 ou 12 mois, pour les contrats et les visites qui reviennent."],
  ["Compte rendu dicté", "Compyo en tire les tâches qui restent et un message pour le client, à relire."],
];

const PAS_ENCORE: string[] = [
  "Pas de comptabilité : un export pour votre comptable.",
  "Pas encore une plateforme agréée pour la facture électronique : il vous en faut une à côté.",
  "Pas d’utilisation complète sans réseau.",
  "Pas de gestion de stock ni de pointage des heures.",
];

export function Fonctionnalites() {
  return (
    <PageFil>
      <TitrePage question="Ça fait quoi, exactement ?" reponse="Du premier message|à la facture payée." />

      <div className="fil-pile">
        {FONCTIONS.map((f) => (
          <section key={f.id} id={f.id} className="fil-fonction" aria-label={fr(f.titre)}>
            <Plan de="client">
              <div className="fil-dans">
                <p className="fil-grand">{fr(f.dit)}</p>
              </div>
            </Plan>
            <Plan de="compyo">
              <div className="fil-cote">
                <div className="fil-dans">
                  <h2 className="fil-moyen">{fr(f.titre)}</h2>
                  <p>{fr(f.texte)}</p>
                  <ul>
                    {f.points.map((p) => (
                      <li key={p}>{fr(p)}</li>
                    ))}
                  </ul>
                </div>
                <Ecran {...f.ecran} />
              </div>
            </Plan>
          </section>
        ))}
      </div>
      <Plan de="vous">
        <h2 className="fil-geant">Vous relisez. Vous envoyez.</h2>
      </Plan>

      <section className="fil-section fil-cadre" aria-labelledby="titre-fiche">
        <h2 id="titre-fiche" className="fil-h2">
          Et tout ça aussi.
        </h2>
        <dl className="fil-fiche">
          {FICHE.map(([nom, texte]) => (
            <div key={nom}>
              <dt>{nom}</dt>
              <dd>{fr(texte)}</dd>
            </div>
          ))}
          <div>
            <dt>Vos données</dt>
            <dd>
              Chaque entreprise ne voit que les siennes. Ni vendues, ni partagées à des fins commerciales.{" "}
              <Link href="/confiance">Où elles sont, qui y a accès</Link>
            </dd>
          </div>
        </dl>
      </section>

      <Echange question="Et ce que ça ne fait pas ?">
        <ul className="fil-liste">
          {PAS_ENCORE.map((p) => (
            <li key={p}>{fr(p)}</li>
          ))}
        </ul>
      </Echange>
    </PageFil>
  );
}

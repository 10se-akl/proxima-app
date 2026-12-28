import Link from "@/components/marketing/fil/Lien";
import { DevisExemple } from "./DevisExemple";
import { FICHES_METIERS } from "@/lib/metiersPages";
import { INSCRIPTION, PageFil, Photo, Plan, Questions, Scene, type QuestionReponse } from "./Fil";
import { ReponsePrete } from "./ReponsePrete";
import { Semaine } from "./Semaine";

// ============================================================
// L'accueil « Le fil » (28/12/2026), la direction choisie par Axel parmi
// trois maquettes (compyo/site-finition/directions/, hors dépôt).
//
// Un seul chantier, du premier message à la facture, raconté par les
// messages eux-mêmes. Mme Dupont et Thomas Durand sont inventés (dit en
// pied de page) ; les textes des messages sont les vrais modèles de
// lib/messagesClient.ts ; les écrans sont ceux de l'application. Chaque
// phrase décrit une fonction qui existe : en retirer une de l'application,
// c'est la retirer ici.
// ============================================================

/** « plombier, électricien, … ou entreprise de rénovation. » */
function PhraseMetiers() {
  return (
    <p className="fil-phrase">
      {FICHES_METIERS.map((f, i) => {
        const nom = i === 0 ? f.nom : f.nom.charAt(0).toLowerCase() + f.nom.slice(1);
        const reste = FICHES_METIERS.length - 1 - i;
        return (
          <span key={f.slug}>
            <Link href={`/metiers/${f.slug}`}>{nom}</Link>
            {reste === 0 ? "." : reste === 1 ? " ou " : ", "}
          </span>
        );
      })}
    </p>
  );
}

// Un dépannage crédible ; inventé, comme tous les exemples du site (pied de page).
const DEVIS_FUITE = [
  { designation: "Déplacement", quantite: 1, unite: "u", prixUnitaire: 35 },
  { designation: "Recherche de fuite et réparation", quantite: 2, unite: "h", prixUnitaire: 55 },
  { designation: "Siphon et joints neufs", quantite: 1, unite: "u", prixUnitaire: 42 },
  { designation: "Flexible d’arrivée d’eau", quantite: 2, unite: "u", prixUnitaire: 14 },
];

const QUESTIONS: QuestionReponse[] = [
  {
    question: "C’est combien ?",
    reponse:
      "Rien pour l’instant. Compyo est en bêta : une période d’essai, sans carte bancaire. Le prix sera annoncé avant la fin, et vous direz oui ou non.",
    lien: { href: "/beta", texte: "Prix et bêta" },
  },
  {
    question: "Ça envoie des messages tout seul ?",
    reponse: "Jamais. Rien ne part chez un client sans que vous ayez appuyé.",
  },
  {
    question: "Ça remplace mon comptable ?",
    reponse: "Non, il ne fait pas la comptabilité. Il sort un fichier de vos factures, à lui envoyer.",
  },
  {
    question: "Ça marche sur mon téléphone ?",
    reponse:
      "Oui : Android, iPhone, et l’ordinateur. Sur Android, vous partagez le message à Compyo. Sur iPhone, vous le copiez, ou vous envoyez une capture d’écran.",
  },
  {
    question: "On est deux à faire les papiers ?",
    reponse:
      "Invitez l’autre : chacun son accès, au téléphone ou à l’ordinateur. Vous voyez les mêmes projets, les mêmes devis, les mêmes factures.",
  },
  {
    question: "Il y a qui derrière ? Et mes données ?",
    reponse:
      "Axel Thfoin, qui développe Compyo seul. Vos données ne sont pas vendues. Une page dit où elles sont, qui y a accès et comment repartir avec.",
    lien: { href: "/confiance", texte: "Vos données" },
  },
];

export function Accueil() {
  return (
    <PageFil>
      {/* L'affiche : les trois phrases tiennent tout l'écran. */}
      <div className="fil-affiche">
        <h1 className="sr-only">Le client écrit. Compyo prépare. Vous envoyez.</h1>
        <div className="fil-plan client">
          <p className="fil-geant" aria-hidden="true">
            <span>Le client </span>
            <span>écrit.</span>
          </p>
          <p className="fil-sous">Pour les artisans du bâtiment, sur téléphone et ordinateur.</p>
        </div>
        <div className="fil-plan compyo">
          <p className="fil-geant" aria-hidden="true">
            <span>Compyo </span>
            <span>prépare.</span>
          </p>
          <p className="fil-sous">Vos réponses, vos devis, vos relances et vos factures.</p>
        </div>
        <div className="fil-plan vous">
          <p className="fil-geant" aria-hidden="true">
            <span>Vous </span>
            <span>envoyez.</span>
          </p>
          <div className="fil-ligne">
            <Link className="fil-bouton" href={INSCRIPTION}>
              Essayer gratuitement
            </Link>
            <span className="fil-aide">Sans carte bancaire.</span>
          </div>
        </div>
      </div>

      <Scene quand="Mardi, 12h40. Vous mangez.">
        <div className="fil-duo">
          <Photo
            nom="camion"
            grand={1000}
            cadrage="60% 60%"
            alt="Un artisan en casquette fait sa pause, assis dans sa camionnette."
          />
          <div className="fil-colonne">
            <Plan de="client">
              <div className="fil-dans">
                <span className="fil-qui">Mme Dupont</span>
                <p className="fil-grand">
                  Bonjour, j’ai une fuite sous l’évier. Vous pouvez passer cette semaine&nbsp;?
                </p>
                <p>12 rue Garibaldi, à Lyon.</p>
              </div>
            </Plan>
            <Plan de="vous">
              <div className="fil-dans">
                <h2 className="fil-moyen">Vous partagez son message à Compyo.</h2>
                <p>Compyo ne lit pas vos SMS tout seul&nbsp;: c’est vous qui choisissez.</p>
              </div>
            </Plan>
          </div>
        </div>
        <ReponsePrete />
      </Scene>

      <Scene quand="Le soir, à table">
        <div className="fil-duo inverse">
          <Plan de="client">
            <div className="fil-dans">
              <span className="fil-qui">Mme Dupont</span>
              <p className="fil-geant">Ça me coûterait combien&nbsp;?</p>
            </div>
          </Plan>
          <Photo nom="soir" grand={810} droite alt="Des mains, un téléphone et un carnet rempli de notes, le soir." />
        </div>
        <Plan de="compyo" etiquette="titre-devis">
          <div className="fil-cote">
            <div className="fil-dans">
              <h2 className="fil-grand" id="titre-devis">
                Le devis est préparé. Les&nbsp;prix, ce sont les vôtres.
              </h2>
              <p>
                Compyo part de la demande et de vos notes dictées. Il calcule avec vos tarifs, ou un tarif de référence
                que vous ajustez. Vous corrigez ce que vous voulez, puis le client signe en ligne.
              </p>
            </div>
            <DevisExemple titre="Devis n° 2026-014" pour="Mme Dupont, Lyon" lignes={DEVIS_FUITE} tvaPct={10} />
          </div>
        </Plan>
        <Plan de="vous">
          <h2 className="fil-geant">Vous relisez. Il&nbsp;part.</h2>
        </Plan>
      </Scene>

      <Scene quand="Cinq jours sans réponse">
        <div className="fil-duo">
          <Plan de="client">
            <div className="fil-dans">
              <span className="fil-qui">Mme Dupont</span>
              <span className="fil-attente" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <p className="fil-moyen">Rien. Elle a oublié.</p>
            </div>
          </Plan>
          <Plan de="compyo" etiquette="titre-relance">
            <div className="fil-dans">
              <h2 className="fil-grand" id="titre-relance">
                La relance est prête.
              </h2>
              <p className="fil-feuille lettre">
                Bonjour, je me permets de revenir vers vous au sujet du devis n°&nbsp;2026-014 du 2&nbsp;octobre.
                Avez-vous des questions&nbsp;? Je reste disponible.
              </p>
              <p>C’est vous qu’on prévient, pas le client.</p>
            </div>
          </Plan>
        </div>
        <Plan de="client">
          <div className="fil-cote">
            <div className="fil-dans">
              <span className="fil-qui">Mme Dupont</span>
              <p className="fil-grand">Ah oui, pardon&nbsp;! Je viens de signer. Vous pouvez venir vendredi&nbsp;?</p>
            </div>
            <div className="fil-feuille">
              <b className="fil-devis-tete">Bon pour accord</b>
              <svg className="fil-signature" viewBox="0 0 520 190" fill="none" aria-hidden="true">
                <path
                  pathLength={1}
                  d="M40 132C60 60 86 22 104 34c22 15-40 98-58 92-14-5 40-44 72-46 22-1-8 44 10 44 20 0 28-46 46-44 14 2-10 42 8 42 22 0 40-74 62-104 8-10 20-6 14 10-14 38-52 96-34 100 20 4 40-50 58-48 14 1-10 44 10 44 24 0 34-48 54-44 16 3-12 42 10 42 30 0 64-40 124-62"
                  stroke="currentColor"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Signé au doigt, sur son téléphone.
            </div>
          </div>
        </Plan>
        <Plan de="compyo" etiquette="titre-vendredi">
          <div className="fil-dans">
            <h2 className="fil-grand" id="titre-vendredi">
              Vendredi est libre.
            </h2>
            <Semaine />
            <p>
              Deux rendez-vous à la même heure&nbsp;: Compyo vous arrête. Vous travaillez dehors et la pluie arrive sur
              votre ville&nbsp;: le planning le signale.
            </p>
          </div>
        </Plan>
      </Scene>

      <Scene quand="Vendredi, 11h. C’est réparé.">
        <div className="fil-duo">
          <Photo nom="chantier" grand={1000} cadrage="50% 40%" alt="Un artisan en salopette rouge, au travail devant un mur." />
          <div className="fil-colonne">
            <Plan de="compyo" etiquette="titre-facture">
              <div className="fil-dans">
                <span className="fil-qui">Facture de Mme Dupont</span>
                <h2 className="fil-geant" id="titre-facture">
                  236,50&nbsp;€
                </h2>
                <p className="fil-moyen">Elle reprend le devis. Rien à retaper.</p>
                <p>
                  Acompte, solde, avoir&nbsp;: les numéros se suivent. Un client oublie de payer, le rappel est écrit.
                </p>
              </div>
            </Plan>
            <Plan de="vous">
              <h2 className="fil-grand">Vous relisez. Vous envoyez. Toujours vous.</h2>
            </Plan>
          </div>
        </div>
      </Scene>

      <Plan de="nuit" id="metiers" etiquette="titre-metiers">
        <h2 className="fil-qui" id="titre-metiers" style={{ marginBottom: 18 }}>
          C’est quoi, votre métier&nbsp;?
        </h2>
        <PhraseMetiers />
      </Plan>

      <div className="fil-scene" id="questions">
        <h2 className="fil-moment">À vous de demander</h2>
        <Questions liste={QUESTIONS} ouvertes={1} />
      </div>
    </PageFil>
  );
}

import Link from "@/components/marketing/fil/Lien";
import { DevisExemple } from "./DevisExemple";
import { FICHES_METIERS } from "@/lib/metiersPages";
import { Bulle, Dit, Ecran, Fil, INSCRIPTION, Moment, PageFil } from "./Fil";
import { ReponsePrete } from "./ReponsePrete";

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

export function Accueil() {
  return (
    <PageFil>
      <section className="fil-haut fil-cadre">
        <h1 className="fil-titre accueil">
          <span className="fil-bulle fil-client">Le client écrit. </span>
          <span className="fil-bulle fil-pret">Compyo prépare. </span>
          <span className="fil-bulle fil-envoye">Vous envoyez.</span>
        </h1>
        <div className="fil-suite">
          <p className="fil-accroche">
            L’application qui prépare vos réponses, devis, relances et factures. Pour les artisans du bâtiment, sur
            téléphone et ordinateur.
          </p>
          <div className="fil-aller">
            <Link className="fil-bouton" href={INSCRIPTION}>
              Essayer gratuitement
            </Link>
            <span className="fil-petit">Sans carte bancaire.</span>
          </div>
        </div>
      </section>

      <Fil etiquette="Un chantier, message après message">
        <Moment>Mardi, 12 h 40. Vous mangez.</Moment>
        <Bulle de="client" qui="Mme Dupont">
          <Dit>Bonjour, j’ai une fuite sous l’évier. Vous pouvez passer cette semaine&nbsp;? 12 rue Garibaldi, à Lyon.</Dit>
        </Bulle>
        <Bulle de="vous">
          <h2>Vous partagez son message à Compyo.</h2>
          <p>Compyo ne lit pas vos SMS tout seul&nbsp;: c’est vous qui choisissez.</p>
        </Bulle>
        <ReponsePrete />

        <Moment>Le soir</Moment>
        <Bulle de="client" qui="Mme Dupont">
          <Dit>Ça me coûterait combien&nbsp;?</Dit>
        </Bulle>
        <Bulle
          de="compyo"
          ecran={
            <DevisExemple lignes={DEVIS_FUITE} tvaPct={10} />
          }
        >
          <h2>Les lignes du devis sont proposées. Les&nbsp;prix, ce sont les vôtres.</h2>
          <p>
            Compyo part de la demande et de vos notes dictées. Il calcule avec vos tarifs, ou un tarif de référence que
            vous ajustez. Vous corrigez ce que vous voulez, puis le client signe en ligne.
          </p>
        </Bulle>
        <Bulle de="vous">
          <h2>Vous relisez. Le devis part.</h2>
        </Bulle>

        <Moment>Cinq jours sans réponse</Moment>
        <Bulle de="compyo" large>
          <h2>La relance est prête. C’est vous qu’on prévient, pas le client.</h2>
          <p className="fil-feuille">
            Bonjour, je me permets de revenir vers vous au sujet du devis <span className="whitespace-nowrap">n° 2026-014</span> du 2 octobre. Avez-vous des
            questions&nbsp;? Je reste disponible.
          </p>
        </Bulle>
        <Bulle de="client" qui="Mme Dupont">
          <Dit>Ah oui, pardon&nbsp;! Je viens de signer. Vous pouvez venir vendredi&nbsp;?</Dit>
        </Bulle>
        <Bulle
          de="compyo"
          ecran={
            <Ecran
              nom="planning-semaine"
              format="fin"
              alt="Écran de Compyo : dans le planning de la semaine, jeudi est pris, avec une alerte météo, et vendredi est libre."
            />
          }
        >
          <h2>Vendredi est libre. Vous posez le rendez-vous.</h2>
          <p>Elle a signé au doigt, sur son téléphone. Vous l’avez su aussitôt.</p>
          <p>
            Deux rendez-vous à la même heure&nbsp;: Compyo vous arrête. Vous travaillez dehors et la pluie arrive sur
            votre ville&nbsp;: le planning le signale.
          </p>
        </Bulle>

        <Moment>Fin du chantier</Moment>
        <Bulle de="compyo" large>
          <h2>La facture reprend le devis. Rien à retaper.</h2>
          <p>Acompte, solde, avoir&nbsp;: les numéros se suivent. Un client oublie de payer, le rappel est écrit.</p>
        </Bulle>
        <Bulle de="vous">
          <h2>Vous relisez. Vous envoyez. Toujours vous.</h2>
        </Bulle>
      </Fil>

      <section className="fil-section fil-cadre" id="metiers" aria-labelledby="titre-metiers">
        <h2 className="fil-h2" id="titre-metiers">
          C’est quoi, votre métier&nbsp;?
        </h2>
        <PhraseMetiers />
      </section>

      <section className="fil-fil fil-cadre fil-section" id="questions" aria-labelledby="titre-questions">
        <h2 className="fil-moment" id="titre-questions">
          À vous de demander
        </h2>
        <Bulle de="client">
          <Dit>C’est combien&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Rien pour l’instant. Compyo est en bêta&nbsp;: une période d’essai, sans carte bancaire. Le prix sera
            annoncé avant la fin, et <Link href="/beta">vous direz oui ou non</Link>.
          </p>
        </Bulle>
        <Bulle de="client">
          <Dit>Ça envoie des messages tout seul&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>Jamais. Rien ne part chez un client sans que vous ayez appuyé.</p>
        </Bulle>
        <Bulle de="client">
          <Dit>Ça remplace mon comptable&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>Non, il ne fait pas la comptabilité. Il sort un fichier de vos factures, à lui envoyer.</p>
        </Bulle>
        <Bulle de="client">
          <Dit>Ça marche sur mon téléphone&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Oui&nbsp;: Android, iPhone, et l’ordinateur. Sur Android, vous partagez le message à Compyo. Sur iPhone,
            vous le copiez, ou vous envoyez une capture d’écran.
          </p>
        </Bulle>
        <Bulle de="client">
          <Dit>On est deux à faire les papiers.</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Invitez l’autre&nbsp;: chacun son accès, au téléphone ou à l’ordinateur. Vous voyez les mêmes projets, les
            mêmes devis, les mêmes factures.
          </p>
        </Bulle>
        <Bulle de="client">
          <Dit>Il y a qui derrière&nbsp;? Et mes données&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            <Link href="/a-propos">Axel Thfoin</Link>, qui développe Compyo seul. Vos données ne sont pas vendues&nbsp;:
            voici <Link href="/confiance">où elles sont, qui y a accès et comment repartir avec</Link>.
          </p>
        </Bulle>
      </section>
    </PageFil>
  );
}

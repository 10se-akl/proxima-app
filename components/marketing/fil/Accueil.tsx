import Link from "@/components/marketing/fil/Lien";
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
            Réponses, devis, relances et factures pour les artisans du bâtiment. Sur votre téléphone.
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
        <ReponsePrete />

        <Moment>Le soir</Moment>
        <Bulle de="client" qui="Mme Dupont">
          <Dit>Ça me coûterait combien&nbsp;?</Dit>
        </Bulle>
        <Bulle
          de="compyo"
          ecran={
            <Ecran
              nom="devis-ia"
              hauteur={392}
              format="bas"
              alt="Écran de Compyo : un projet pas encore chiffré, avec le bouton « Préparer le devis » et la mention « Vous relisez avant l’envoi »."
            />
          }
        >
          <h2>Les lignes du devis sont proposées. Les prix, ce sont les vôtres.</h2>
          <p>
            Compyo part de la demande et de vos notes dictées. Il calcule avec vos tarifs, ou un tarif de référence que
            vous ajustez. Vous corrigez ce que vous voulez.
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
          <Dit>Ah oui, pardon&nbsp;! Je viens de signer. On peut commencer jeudi&nbsp;?</Dit>
        </Bulle>
        <Bulle
          de="compyo"
          ecran={
            <Ecran
              nom="planning-semaine"
              alt="Écran de Compyo : le planning de la semaine, avec les rendez-vous et une alerte météo."
            />
          }
        >
          <h2>Jeudi est libre. Vous posez le rendez-vous.</h2>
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
          <p>Gratuit pendant la bêta, sans carte bancaire. Le prix sera annoncé avant la fin.</p>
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
          <p>Non. Compyo sort un export pour lui. Il ne fait pas la comptabilité.</p>
        </Bulle>
        <Bulle de="client">
          <Dit>Et sur iPhone&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Oui, et sur Android et ordinateur. Sur Android, vous partagez le message à Compyo. Sur iPhone, vous le
            copiez, ou vous envoyez une capture d’écran.
          </p>
        </Bulle>
        <Bulle de="client">
          <Dit>Il y a qui derrière&nbsp;? Et mes données&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            <Link href="/a-propos">Axel Thfoin</Link>, qui développe Compyo seul. Vos données ne sont pas vendues&nbsp;:
            voici <Link href="/confiance">où elles sont et qui y a accès</Link>.
          </p>
        </Bulle>
      </section>
    </PageFil>
  );
}

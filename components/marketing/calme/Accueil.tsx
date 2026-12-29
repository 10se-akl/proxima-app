import Link from "@/components/marketing/fil/Lien";
import { fr } from "@/components/marketing/fil/fr";
import { FICHES_METIERS } from "@/lib/metiersPages";
import { totalLigne, totaux } from "@/components/marketing/metiers/exemplesMetiers";
import { Entete } from "./Entete";
import { Pied } from "./Pied";
import { ReponsePrete, Semaine } from "./Gestes";
import "./calme.css";

// ============================================================
// L'accueil au style calme (29/12/2026, demande d'Axel) : « comme un bon
// logiciel, pas une affiche ». Couleurs et tailles : app/calme.css.
//
// Un seul chantier, du premier message à la facture, une étape à la fois :
// un titre, une phrase, une carte. Mme Dupont et Thomas Durand sont inventés
// (dit en pied de page) ; les textes des messages sont les vrais modèles de
// lib/messagesClient.ts ; l'écran montré est celui de l'application
// (outils-apercu/, données inventées). Chaque phrase décrit une fonction qui
// existe : en retirer une de l'application, c'est la retirer ici.
// ============================================================

const INSCRIPTION = "/demander-acces";

// Un dépannage crédible ; inventé, comme tous les exemples du site.
const DEVIS_FUITE = {
  tvaPct: 10,
  lignes: [
    { designation: "Déplacement", quantite: 1, unite: "u", prixUnitaire: 35 },
    { designation: "Recherche de fuite et réparation", quantite: 2, unite: "h", prixUnitaire: 55 },
    { designation: "Siphon et joints neufs", quantite: 1, unite: "u", prixUnitaire: 42 },
    { designation: "Flexible d’arrivée d’eau", quantite: 2, unite: "u", prixUnitaire: 14 },
  ],
};

const QUESTIONS: { question: string; reponse: string; lien?: { href: string; texte: string } }[] = [
  {
    question: "C’est combien ?",
    reponse:
      "Rien pour l’instant. Compyo est en bêta : une période d’essai, sans carte bancaire. Le prix sera annoncé avant la fin, et vous direz oui ou non.",
    lien: { href: "/beta", texte: "Prix et bêta" },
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
    question: "Il y a qui derrière ?",
    reponse: "Axel Thfoin, qui développe Compyo seul.",
    lien: { href: "/a-propos", texte: "Qui est derrière" },
  },
];

function euros(n: number): string {
  const [entier, centimes] = n.toFixed(2).split(".");
  return `${entier.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0")},${centimes}\u00a0€`;
}

function Etape({ quand, titre, texte, children }: { quand: string; titre: string; texte: string; children: React.ReactNode }) {
  return (
    <li className="k-etape">
      <div className="k-etape-texte">
        <p className="k-quand">{fr(quand)}</p>
        <h3>{fr(titre)}</h3>
        <p>{fr(texte)}</p>
      </div>
      <div>{children}</div>
    </li>
  );
}

export function Accueil() {
  const somme = totaux(DEVIS_FUITE);
  return (
    <div data-calme className="k-site">
      <Entete />
      <main id="contenu">
        <section className="k-cadre k-haut">
          <div>
            <h1>
              <span>Le client écrit. </span>
              <span>Compyo prépare. </span>
              <span>Vous envoyez.</span>
            </h1>
            <p className="k-chapeau">
              Réponses, devis, relances et factures pour les artisans du bâtiment, sur téléphone et ordinateur.
            </p>
            <div className="k-actions">
              <Link className="k-bouton" href={INSCRIPTION}>
                Essayer gratuitement
              </Link>
              <a className="k-bouton clair" href="#exemple">
                Voir un exemple
              </a>
            </div>
            <p className="k-aide">Gratuit pendant la bêta, sans carte bancaire.</p>
          </div>
          <div className="k-telephone">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/site/aujourdhui-telephone.webp"
              width={780}
              height={1320}
              alt="L’écran Aujourd’hui de Compyo : un bouton pour coller le message d’un client, le rendez-vous de 10 h chez M. Bernard, et la journée."
              fetchPriority="high"
            />
          </div>
        </section>

        <section className="k-section" id="exemple" aria-labelledby="titre-exemple">
          <div className="k-cadre">
            <div className="k-intro">
              <h2 id="titre-exemple">Un chantier, du message à la&nbsp;facture</h2>
              <p>Mme Dupont a une fuite sous l’évier. Voici ce que Compyo prépare, et ce que vous faites.</p>
            </div>
            <ol className="k-etapes">
              <Etape
                quand="Mardi, 12h40"
                titre="Elle vous écrit"
                texte="Vous partagez son message à Compyo. Son nom, son adresse et son besoin sont rangés dans un projet, et la réponse est écrite."
              >
                <ReponsePrete />
              </Etape>

              <Etape
                quand="Le soir, à table"
                titre="Le devis est préparé"
                texte="Il part de sa demande, de vos notes et de vos tarifs. Vous corrigez, vous relisez, et elle signe en ligne."
              >
                <div className="k-carte">
                  <p className="k-carte-tete">
                    <b>Devis n°&nbsp;2026-014</b>
                    <span className="k-attente">À relire</span>
                  </p>
                  <ul className="k-lignes">
                    {DEVIS_FUITE.lignes.map((l) => (
                      <li key={l.designation}>
                        <span>
                          {fr(l.designation)}
                          {l.quantite !== 1 && (
                            <small>
                              {l.quantite}&nbsp;{l.unite} × {euros(l.prixUnitaire)}
                            </small>
                          )}
                        </span>
                        <span>{euros(totalLigne(l))}</span>
                      </li>
                    ))}
                  </ul>
                  <dl className="k-totaux">
                    <div>
                      <dt>Total HT</dt>
                      <dd>{euros(somme.ht)}</dd>
                    </div>
                    <div>
                      <dt>TVA {DEVIS_FUITE.tvaPct}&nbsp;%</dt>
                      <dd>{euros(somme.tva)}</dd>
                    </div>
                    <div>
                      <dt>Total TTC</dt>
                      <dd>{euros(somme.ttc)}</dd>
                    </div>
                  </dl>
                </div>
              </Etape>

              <Etape
                quand="Cinq jours sans réponse"
                titre="La relance est prête"
                texte="C’est vous que Compyo prévient, pas elle. Vous relisez, vous envoyez, et elle signe au doigt sur son téléphone."
              >
                <div className="k-carte">
                  <div className="k-bloc">
                    <p className="k-qui">Votre relance</p>
                    <p>
                      Bonjour, je me permets de revenir vers vous au sujet du devis{" "}
                      <span className="k-insecable">n° 2026-014</span> du 29&nbsp;septembre. Avez-vous des questions&nbsp;? Je reste disponible.
                    </p>
                  </div>
                  <p className="k-carte-tete">
                    <span>Devis n°&nbsp;2026-014</span>
                    <span className="k-fait">Signé</span>
                  </p>
                </div>
              </Etape>

              <Etape
                quand="Le lendemain"
                titre="Vendredi est libre"
                texte="Deux rendez-vous à la même heure : Compyo vous arrête. La pluie arrive sur votre ville : le planning le signale."
              >
                <Semaine />
              </Etape>

              <Etape
                quand={"Vendredi, 11\u00a0h"}
                titre="La facture reprend le devis"
                texte="Rien à retaper. Acompte, solde, avoir : les numéros se suivent. Si elle oublie de payer, le rappel est écrit."
              >
                <div className="k-carte">
                  <p className="k-carte-tete">
                    <b>Facture de Mme Dupont</b>
                    <span className="k-fait">Payée</span>
                  </p>
                  <dl className="k-totaux">
                    <div>
                      <dt>Total TTC</dt>
                      <dd>{euros(somme.ttc)}</dd>
                    </div>
                  </dl>
                </div>
              </Etape>
            </ol>
          </div>
        </section>

        <section className="k-section" aria-labelledby="titre-vous">
          <div className="k-cadre k-deux">
            {/* Photo libre (Pexels) : la personne ne recommande pas Compyo. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="k-photo"
              src="/site/camion-560.webp"
              srcSet="/site/camion-560.webp 560w, /site/camion-1000.webp 1000w"
              sizes="(min-width: 900px) 500px, 100vw"
              alt="Un artisan en casquette fait sa pause, assis dans sa camionnette."
              loading="lazy"
              decoding="async"
            />
            <div>
              <h2 id="titre-vous">C’est toujours vous qui&nbsp;décidez</h2>
              <dl className="k-points">
                <div>
                  <dt>Rien ne part tout seul</dt>
                  <dd>Aucun message n’arrive chez un client sans que vous ayez appuyé.</dd>
                </div>
                <div>
                  <dt>Les prix sont les vôtres</dt>
                  <dd>Compyo calcule avec vos tarifs, ou un tarif de référence que vous ajustez.</dd>
                </div>
                <div>
                  <dt>Vos données ne sont pas vendues</dt>
                  <dd>
                    Une page dit où elles sont, qui y a accès et comment repartir avec.{" "}
                    <Link href="/confiance">Vos données</Link>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </section>

        <section className="k-section" id="metiers" aria-labelledby="titre-metiers">
          <div className="k-cadre">
            <div className="k-intro">
              <h2 id="titre-metiers">Votre métier</h2>
              <p>Chaque page montre un devis de votre métier.</p>
            </div>
            <ul className="k-metiers">
              {FICHES_METIERS.map((f) => (
                <li key={f.slug}>
                  <Link href={`/metiers/${f.slug}`}>{f.nom}</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="k-section" id="questions" aria-labelledby="titre-questions">
          <div className="k-cadre k-cote">
            <div className="k-intro">
              <h2 id="titre-questions">Vos questions</h2>
              <p>
                <Link href="/questions-frequentes">Toutes les questions</Link>
              </p>
            </div>
            <div className="k-carte k-questions">
              {QUESTIONS.map((q) => (
                <details key={q.question}>
                  <summary>
                    <h3>{fr(q.question)}</h3>
                  </summary>
                  <p>
                    {fr(q.reponse)}
                    {q.lien && (
                      <>
                        {" "}
                        <Link href={q.lien.href}>{q.lien.texte}</Link>
                      </>
                    )}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="k-section k-fin" aria-labelledby="titre-fin">
          <div className="k-cadre">
            <h2 id="titre-fin">Essayez avec le dernier message d’un vrai client</h2>
            <p>Vous créez votre compte, puis vous donnez le message à Compyo.</p>
            <Link className="k-bouton" href={INSCRIPTION}>
              Essayer gratuitement
            </Link>
          </div>
        </section>
      </main>
      <Pied />
    </div>
  );
}

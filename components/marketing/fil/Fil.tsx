import { Arrivees } from "./Arrivees";
import { fr } from "./fr";
import Link from "@/components/marketing/fil/Lien";
import { Entete } from "./Entete";
import { Pied } from "./Pied";
import "./fil.css";

// ============================================================
// « Le fil » (28/12/2026) : le site public est une conversation.
//
// Trois voix, trois couleurs, partout le même sens :
//   client → gris, à gauche  : le client écrit, ou l'artisan pose sa question ;
//   compyo → jaune, à gauche : ce que Compyo a préparé, pas encore parti ;
//   vous   → vert, à droite  : ce qui est envoyé, et les réponses du site ;
//   note   → contour, à droite : ce que l'artisan dicte pour lui, jamais envoyé.
// Règles et exemples : docs/marque-site.md. Styles : fil.css.
// ============================================================

export const INSCRIPTION = "/demander-acces";

type Voix = "client" | "compyo" | "vous" | "note";
const CLASSE_VOIX: Record<Voix, string> = {
  client: "fil-client",
  compyo: "fil-pret",
  vous: "fil-envoye",
  note: "fil-note",
};

/** Une page du site : l'en-tête, le contenu, l'appel à essayer, le pied. */
export function PageFil({ children, appel = true }: { children: React.ReactNode; appel?: boolean }) {
  return (
    <>
      <Entete />
      <main id="contenu" className="fil-page">
        {children}
        {appel && <Appel />}
      </main>
      <Pied />
      <Arrivees />
    </>
  );
}

/** Le titre d'une page : la question que l'artisan se pose, puis la réponse. */
/** « Voici les faits,|et ce qu’on ne promet pas. » : la barre dit où couper sur
 *  ordinateur, pour que la bulle épouse son texte. Sur téléphone, le texte
 *  coule normalement. */
function EnLignes({ texte }: { texte: string }) {
  const lignes = texte.split("|");
  return (
    <>
      {lignes.map((l, i) => (
        <span key={l} className="fil-coupe">
          {fr(l)}
          {i < lignes.length - 1 && " "}
        </span>
      ))}
    </>
  );
}

export function TitrePage({
  question,
  reponse,
  ariane,
  children,
}: {
  question: string;
  reponse?: string;
  ariane?: { nom: string; href?: string }[];
  children?: React.ReactNode;
}) {
  return (
    <section className="fil-haut fil-cadre">
      {ariane && (
        <nav aria-label="Fil d’Ariane" className="fil-ariane">
          {ariane.map((e, i) => (
            <span key={e.nom} className="contents">
              {i > 0 && <span aria-hidden="true">/</span>}
              {e.href ? <Link href={e.href}>{e.nom}</Link> : <span aria-current="page">{e.nom}</span>}
            </span>
          ))}
        </nav>
      )}
      <h1 className="fil-titre">
        <span className="fil-bulle fil-client">
          <EnLignes texte={question} />{" "}
        </span>
        {reponse && (
          <span className="fil-bulle fil-envoye">
            <EnLignes texte={reponse} />
          </span>
        )}
      </h1>
      {children}
    </section>
  );
}

/** Une suite de bulles. */
export function Fil({ children, etiquette, id }: { children: React.ReactNode; etiquette?: string; id?: string }) {
  return (
    <section className="fil-fil fil-cadre" aria-label={etiquette} id={id}>
      {children}
    </section>
  );
}

/** Le repère de temps entre deux messages : « Mardi, 12 h 40 ». */
export function Moment({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <p className="fil-moment" id={id}>
      {children}
    </p>
  );
}

export function Bulle({
  de,
  qui,
  large = false,
  ecran,
  id,
  children,
}: {
  de: Voix;
  /** Le nom de celui qui parle, au-dessus du message. */
  qui?: string;
  /** Une grande bulle : un titre et un texte. */
  large?: boolean;
  /** Une capture (<Ecran>), sous le texte sur téléphone, à sa droite sur
   *  ordinateur. La bulle est alors toujours large. */
  ecran?: React.ReactNode;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <div id={id} className={`fil-bulle ${CLASSE_VOIX[de]}${large || ecran ? " fil-large" : ""}${ecran ? " deux" : ""}`}>
      {ecran ? (
        <div className="fil-dedans">
          {qui && <span className="fil-qui">{qui}</span>}
          {children}
        </div>
      ) : (
        <>
          {qui && <span className="fil-qui">{qui}</span>}
          {children}
        </>
      )}
      {ecran}
    </div>
  );
}

/** Un message court, en grand : ce que quelqu'un a écrit. */
export function Dit({ children }: { children: React.ReactNode }) {
  return <p className="fil-dit">{children}</p>;
}

/** Une vraie capture de l'application (public/guide/, version téléphone
 *  claire). `coupe` : le haut d'un écran entier ; `fin` : le bas d'un écran
 *  entier (une feuille ouverte) ; `bas` : un morceau d'écran, avec un peu de
 *  marge. */
export function Ecran({
  nom,
  alt,
  hauteur = 1688,
  format = "coupe",
}: {
  /** Le nom du fichier sans « -telephone-clair.webp ». */
  nom: string;
  alt: string;
  hauteur?: number;
  format?: "coupe" | "fin" | "bas";
}) {
  return (
    <div className={`fil-ecran ${format}`}>
      <img
        src={`/guide/${nom}-telephone-clair.webp`}
        alt={alt}
        width={780}
        height={hauteur}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

export type QuestionReponse = {
  question: string;
  reponse: string;
  lien?: { href: string; texte: string };
};

/** Des questions à ouvrir au doigt. <details> : marche sans script, et la
 *  réponse est dans la page (les questions balisées pour Google doivent y
 *  être, mot pour mot). */
export function Questions({ liste, ouvertes = 0 }: { liste: readonly QuestionReponse[]; ouvertes?: number }) {
  return (
    <div className="fil-questions">
      {liste.map((q, i) => (
        <details key={q.question} open={i < ouvertes}>
          <summary className="fil-bulle fil-client">
            <h3>{fr(q.question)}</h3>
          </summary>
          <div className="fil-bulle fil-envoye">
            <p>{fr(q.reponse)}</p>
            {q.lien && <Link href={q.lien.href}>{q.lien.texte}</Link>}
          </div>
        </details>
      ))}
    </div>
  );
}

/** Une question en bulle grise, et une réponse posée sur la page : pour les
 *  réponses trop longues pour une bulle verte (données, bêta, à propos). */
export function Longue({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <div className="fil-longue">
      <h2 className="fil-bulle fil-client fil-dit">{fr(question)}</h2>
      <div className="fil-longue-texte">{children}</div>
    </div>
  );
}

export function Longues({ children }: { children: React.ReactNode }) {
  return <section className="fil-section fil-cadre fil-longues">{children}</section>;
}

/** Une section de texte à lire, sans bulle. */
export function Prose({ titre, id, children }: { titre?: string; id?: string; children: React.ReactNode }) {
  return (
    <section className="fil-section fil-cadre" id={id}>
      <div className="fil-prose">
        {titre && <h2>{titre}</h2>}
        {children}
      </div>
    </section>
  );
}

/** L'appel à essayer, en bas de chaque page : la barre où l'on écrit. */
export function Appel() {
  return (
    <section className="fil-saisie" aria-labelledby="titre-appel">
      <div className="fil-cadre">
        <h2 id="titre-appel" className="fil-h2">
          Essayez avec un vrai message.
        </h2>
        {/* Ça ressemble à un champ : on appuie n'importe où, on y va. */}
        <Link className="fil-saisie-barre" href={INSCRIPTION}>
          <span aria-hidden="true">Le dernier message d’un client…</span>
          <b className="fil-bouton">Essayer gratuitement</b>
        </Link>
        <p className="fil-petit">Vous créez votre compte, puis vous donnez le message à Compyo. Gratuit pendant la bêta, sans carte bancaire.</p>
      </div>
    </section>
  );
}

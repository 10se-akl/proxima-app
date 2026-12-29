import Link from "./Lien";
import { fr } from "./fr";
import { Entete } from "./Entete";
import { Pied } from "./Pied";
import "./site.css";

// ============================================================
// Les briques des pages du site (30/12/2026) : un titre, des sections
// séparées d'un filet, des cartes blanches. Une page en choisit quelques-unes
// et n'écrit pas de style. Mise en page : site.css. Couleurs : app/globals.css.
// Règles et exemples : docs/marque-site.md.
// ============================================================

export const INSCRIPTION = "/demander-acces";

/** Une page du site : l'en-tête, le contenu, l'appel à essayer, le pied. */
export function Page({ children, appel = true }: { children: React.ReactNode; appel?: boolean }) {
  return (
    <div className="k-site">
      <Entete />
      <main id="contenu">
        {children}
        {appel && <Appel />}
      </main>
      <Pied />
    </div>
  );
}

/** Le haut d'une page : le titre, une ou deux phrases, un geste. `cote` : une
 *  image à droite sur ordinateur, dessous sur téléphone. */
export function Tete({
  titre,
  texte,
  ariane,
  cote,
  children,
}: {
  titre: string;
  texte?: React.ReactNode;
  ariane?: { nom: string; href?: string }[];
  cote?: React.ReactNode;
  children?: React.ReactNode;
}) {
  const contenu = (
    <>
      {ariane && (
        <nav aria-label="Fil d’Ariane" className="k-ariane">
          <ol>
            {ariane.map((e) => (
              <li key={e.nom}>{e.href ? <Link href={e.href}>{e.nom}</Link> : <span aria-current="page">{e.nom}</span>}</li>
            ))}
          </ol>
        </nav>
      )}
      <h1>{fr(titre)}</h1>
      {texte && <p className="k-chapeau">{typeof texte === "string" ? fr(texte) : texte}</p>}
      {children}
    </>
  );
  return (
    <section className="k-cadre k-tete">
      {cote ? (
        <div className="k-deux">
          <div>{contenu}</div>
          {cote}
        </div>
      ) : (
        contenu
      )}
    </section>
  );
}

/** Une section : son titre à gauche sur ordinateur, son contenu à droite.
 *  `pleine` : le contenu passe dessous et prend toute la largeur. */
export function Section({
  titre,
  id,
  intro,
  pleine = false,
  children,
}: {
  titre: string;
  id?: string;
  intro?: React.ReactNode;
  pleine?: boolean;
  children: React.ReactNode;
}) {
  const nom = `titre-${id ?? titre.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").slice(0, 32)}`;
  return (
    <section className="k-section" id={id} aria-labelledby={nom}>
      <div className={`k-cadre ${pleine ? "" : "k-cote"}`}>
        <div className="k-intro">
          <h2 id={nom}>{fr(titre)}</h2>
          {intro && <p>{intro}</p>}
        </div>
        <div className="k-corps">{children}</div>
      </div>
    </section>
  );
}

/** Des questions qui demandent plus d'une phrase : la question à gauche, la
 *  réponse à droite, un filet entre chaque. */
export function Fiche({ children }: { children: React.ReactNode }) {
  return <div className="k-cadre k-fiche">{children}</div>;
}
export function Ligne({ titre, children }: { titre: string; children: React.ReactNode }) {
  return (
    <section>
      <h2>{fr(titre)}</h2>
      <div className="k-prose">{children}</div>
    </section>
  );
}

/** Une étape : quand, ce qui se passe, et une carte ou une image à côté.
 *  `niveau` : h2 quand les étapes suivent directement le titre de la page. */
export function Etapes({ children }: { children: React.ReactNode }) {
  return <ol className="k-etapes">{children}</ol>;
}
export function Etape({
  quand,
  titre,
  texte,
  id,
  points,
  niveau: Titre = "h3",
  children,
}: {
  quand: string;
  titre: string;
  texte: string;
  id?: string;
  points?: string[];
  niveau?: "h2" | "h3";
  children: React.ReactNode;
}) {
  return (
    <li className="k-etape" id={id}>
      <div className="k-etape-texte">
        <p className="k-quand">{fr(quand)}</p>
        <Titre>{fr(titre)}</Titre>
        <p>{fr(texte)}</p>
        {points && <Liste points={points} />}
      </div>
      <div>{children}</div>
    </li>
  );
}

/** Une liste courte, un tiret devant chaque ligne. */
export function Liste({ points }: { points: readonly string[] }) {
  return (
    <ul className="k-liste">
      {points.map((p) => (
        <li key={p}>{fr(p)}</li>
      ))}
    </ul>
  );
}

/** Des points côte à côte : un titre court, une ou deux phrases. */
export function Points({ liste, colonnes = 2 }: { liste: readonly { titre: string; texte: React.ReactNode }[]; colonnes?: 2 | 3 }) {
  return (
    <dl className={`k-grille ${colonnes === 3 ? "trois" : ""}`}>
      {liste.map((p) => (
        <div key={p.titre}>
          <dt>{fr(p.titre)}</dt>
          <dd>{typeof p.texte === "string" ? fr(p.texte) : p.texte}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Une photo du métier. Images libres (Pexels) dans public/site/ ; personne
 *  sur ces photos ne recommande Compyo, et on ne le laisse pas entendre. */
export function Photo({
  nom,
  grand,
  alt,
  cadrage,
  prioritaire = false,
}: {
  nom: "camion" | "depart" | "chantier" | "soir";
  /** La largeur du grand fichier (le petit fait 560). */
  grand: number;
  alt: string;
  cadrage?: string;
  prioritaire?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="k-photo"
      src={`/site/${nom}-560.webp`}
      srcSet={`/site/${nom}-560.webp 560w, /site/${nom}-${grand}.webp ${grand}w`}
      sizes="(min-width: 900px) 500px, 100vw"
      alt={alt}
      loading={prioritaire ? "eager" : "lazy"}
      decoding="async"
      style={cadrage ? { objectPosition: cadrage } : undefined}
    />
  );
}

/** Une vraie capture de l'application (public/guide/, version téléphone
 *  claire). `coupe` : le haut d'un écran entier (`haut` : un peu plus) ; `fin` : le bas d'un écran
 *  entier (une feuille ouverte) ; `bas` : un morceau d'écran. */
export function Ecran({
  nom,
  alt,
  hauteur = 1688,
  format = "coupe",
  prioritaire = false,
}: {
  /** Le nom du fichier sans « -telephone-clair.webp ». */
  nom: string;
  alt: string;
  hauteur?: number;
  format?: "coupe" | "haut" | "fin" | "bas";
  /** La première image de la page : chargée tout de suite. */
  prioritaire?: boolean;
}) {
  return (
    <div className={`k-ecran ${format}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/guide/${nom}-telephone-clair.webp`} alt={alt} width={780} height={hauteur} loading={prioritaire ? "eager" : "lazy"} decoding="async" />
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
export function Questions({ liste }: { liste: readonly QuestionReponse[] }) {
  return (
    <div className="k-carte k-questions">
      {liste.map((q) => (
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
  );
}

/** L'appel à essayer, en bas de chaque page. */
export function Appel() {
  return (
    <section className="k-section k-fin" aria-labelledby="titre-fin">
      <div className="k-cadre">
        <h2 id="titre-fin">Essayez avec le dernier message d’un vrai client</h2>
        <p>Vous créez votre compte, puis vous donnez le message à Compyo. Gratuit pendant la bêta, sans carte bancaire.</p>
        <Link className="k-bouton" href={INSCRIPTION}>
          Essayer gratuitement
        </Link>
      </div>
    </section>
  );
}

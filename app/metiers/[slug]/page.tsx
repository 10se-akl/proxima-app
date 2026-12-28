import { fr } from "@/components/marketing/fil/fr";
import type { Metadata } from "next";
import Link from "@/components/marketing/fil/Lien";
import { notFound } from "next/navigation";
import { INSCRIPTION, PageFil, Plan, Questions, Scene, TitrePage } from "@/components/marketing/fil/Fil";
import { CONTENUS_METIERS } from "@/components/marketing/metiers/contenusMetiers";
import { DevisExemple } from "@/components/marketing/fil/DevisExemple";
import { EXEMPLES_METIERS } from "@/components/marketing/metiers/exemplesMetiers";
import { MESSAGES_METIERS } from "@/components/marketing/metiers/messagesMetiers";
import { METIERS_VITRINE } from "@/components/marketing/vitrine/metiers/donnees";
import { JsonLd } from "@/components/seo/JsonLd";
import { FICHES_METIERS, FICHE_PAR_SLUG } from "@/lib/metiersPages";
import { faqPage, filAriane, metaPage } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

// ============================================================
// /metiers/[slug] — une page par métier.
//
// 20/09 : dix-huit adresses, trois pages écrites (les autres en noindex).
// 25/09 : les dix-huit écrites, et une page plus complète, pensée pour
// répondre aux questions qu'un artisan pose à Google ou à un assistant IA
// (« quel logiciel de devis pour un électricien ? ») :
//   1. la question en titre, et la scène — une heure, un lieu, un geste ;
//   2. un chantier type en conversation (« Le fil », 28/12/2026) : le
//      message du client, la note dictée, les questions posées avant de
//      chiffrer (celles de l'application), le devis d'exemple ;
//   3. trois choses qui changent pour ce métier ;
//   4. une FAQ propre au métier, visible ET balisée (FAQPage) ;
//   5. les métiers voisins et la page pilier /metiers.
// Fil d'Ariane visible et balisé (BreadcrumbList).
//
// Un métier ajouté plus tard sans texte reste en `noindex` et hors
// sitemap (voir lib/metiersPages.ts) : pas de page creuse dans l'index.
// ============================================================

export function generateStaticParams() {
  return FICHES_METIERS.map((f) => ({ slug: f.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const fiche = FICHE_PAR_SLUG[params.slug];
  if (!fiche) return {};
  const contenu = CONTENUS_METIERS[fiche.slug];

  if (!contenu || !fiche.redigee) {
    return {
      title: `Compyo pour ${fiche.article} ${fiche.nom.toLowerCase()}`,
      // Pas encore de contenu propre : hors index, et hors sitemap (voir
      // app/sitemap.ts). `follow` reste actif, les liens de la page (vers
      // l'accueil, vers la bêta) gardent leur valeur.
      robots: { index: false, follow: true },
    };
  }

  return metaPage({ titre: contenu.titreMeta, description: contenu.descriptionMeta, chemin: `/metiers/${fiche.slug}` });
}

/** « Électricien » → « Électriciens » ; « Entreprise de rénovation » →
 *  « Entreprises de rénovation ». */
function pluriel(nom: string) {
  return nom.includes(" de ") ? nom.replace(" de ", "s de ") : `${nom}s`;
}

/** « Il est 20h05. Vous sortez… » → l'heure, puis la scène. */
function heureEtScene(scene: string): [string, string] {
  const fin = scene.indexOf(". ");
  return [scene.slice(0, fin + 1), scene.slice(fin + 2)];
}

export default function PageMetier({ params }: { params: { slug: string } }) {
  const fiche = FICHE_PAR_SLUG[params.slug];
  if (!fiche) notFound();

  const contenu = fiche.redigee ? CONTENUS_METIERS[fiche.slug] : undefined;
  const exemple = EXEMPLES_METIERS.find((m) => m.id === fiche.id);
  const vitrine = METIERS_VITRINE.find((m) => m.id === fiche.id);
  const minuscule = fiche.nom.toLowerCase();
  const chemin = `/metiers/${fiche.slug}`;
  const proches = (contenu?.proches ?? []).map((s) => FICHE_PAR_SLUG[s]).filter(Boolean);

  const [heure, scene] = contenu ? heureEtScene(contenu.scene) : ["", ""];

  return (
    <PageFil>
      <JsonLd
        donnees={filAriane([
          { nom: "Accueil", chemin: "/" },
          { nom: "Métiers", chemin: "/metiers" },
          { nom: fiche.nom, chemin },
        ])}
      />
      {contenu && (
        <>
          <JsonLd donnees={faqPage(contenu.faq)} />
          <JsonLd
            donnees={{
              "@context": "https://schema.org",
              "@type": "WebPage",
              "@id": `${SITE_URL}${chemin}#page`,
              url: `${SITE_URL}${chemin}`,
              name: contenu.titreMeta,
              description: contenu.descriptionMeta,
              inLanguage: "fr-FR",
              isPartOf: { "@id": `${SITE_URL}/#site` },
              about: { "@id": `${SITE_URL}/#logiciel` },
              audience: { "@type": "BusinessAudience", audienceType: pluriel(fiche.nom) },
            }}
          />
        </>
      )}
      <TitrePage
        question={`Compyo pour ${fiche.article} ${minuscule},|ça donne quoi ?`}
        ariane={[{ nom: "Accueil", href: "/" }, { nom: "Métiers", href: "/metiers" }, { nom: fiche.nom }]}
      >
        <p className="fil-accroche">
          {contenu
            ? fr(scene)
            : `La page dédiée aux ${minuscule}s est en cours d’écriture. En attendant, voici ce que Compyo demande avant de chiffrer un chantier de ${minuscule}, et à quoi ressemble le devis qui en sort.`}
        </p>
        <div className="fil-aller">
          <Link href={INSCRIPTION} className="fil-bouton">
            Essayer gratuitement
          </Link>
          <span className="fil-petit">Sans carte bancaire.</span>
        </div>
      </TitrePage>

      <Scene quand={heure || "Un exemple"}>
        <div className={vitrine ? "fil-duo inverse" : "fil-pile"}>
          <Plan de="client">
            <div className="fil-dans">
              <span className="fil-qui">Un client</span>
              <p className="fil-grand">{fr(MESSAGES_METIERS[fiche.id])}</p>
            </div>
          </Plan>
          {vitrine && (
            <Plan de="note">
              <div className="fil-dans">
                <span className="fil-qui">Sur place, vous dictez</span>
                <p className="fil-moyen">«&nbsp;{fr(vitrine.dictee)}&nbsp;»</p>
              </div>
            </Plan>
          )}
        </div>
        {exemple && (
          <div className="fil-duo egal">
            <Plan de="compyo">
              <div className="fil-dans" style={{ alignContent: "start" }}>
                <h2 className="fil-grand">Avant de chiffrer, Compyo vous rappelle de vérifier&nbsp;:</h2>
                <ul className="fil-liste fil-lire">
                  {exemple.checklist.map((question) => (
                    <li key={question}>{fr(question)}</li>
                  ))}
                </ul>
              </div>
            </Plan>
            <Plan de="compyo">
              <div className="fil-dans" style={{ alignContent: "start" }}>
                <h2 className="fil-grand">Le devis est préparé. Les&nbsp;prix, ce sont les vôtres.</h2>
                <DevisExemple titre="Devis" pour={fr(exemple.chantier)} lignes={exemple.lignes} tvaPct={exemple.tvaPct} />
                <p>Un exemple, pas un tarif&nbsp;: dans Compyo, vous réglez vos prix.</p>
              </div>
            </Plan>
          </div>
        )}
        <Plan de="vous">
          <h2 className="fil-geant">Vous relisez. Vous envoyez.</h2>
        </Plan>
      </Scene>

      {contenu && (
        <section className="fil-section" aria-labelledby="titre-change">
          <h2 id="titre-change" className="fil-h2" style={{ paddingInline: "var(--fil-px)" }}>
            Ce que ça change
          </h2>
          <div className="fil-grille trois">
            {contenu.points.map((point) => (
              <div key={point.titre}>
                <h3>{fr(point.titre)}</h3>
                <p>{fr(point.texte)}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {contenu && (
        <section className="fil-scene" aria-labelledby="titre-faq">
          <h2 id="titre-faq" className="fil-moment" style={{ marginTop: 0 }}>
            À vous de demander
          </h2>
          <Questions liste={contenu.faq} />
        </section>
      )}

      {proches.length > 0 && (
        <section className="fil-section fil-cadre" aria-labelledby="titre-proches">
          <h2 id="titre-proches" className="fil-h2">
            Vous faites aussi autre chose&nbsp;?
          </h2>
          <p className="fil-puces" style={{ marginTop: 16 }}>
            {proches.map((p) => (
              <Link key={p.slug} href={`/metiers/${p.slug}`} className="fil-puce">
                {p.nom}
              </Link>
            ))}
            <Link href="/metiers" className="fil-puce">
              Tous les métiers
            </Link>
          </p>
        </section>
      )}
    </PageFil>
  );
}

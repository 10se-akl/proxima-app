import { fr } from "@/components/marketing/site/fr";
import type { Metadata } from "next";
import Link from "@/components/marketing/site/Lien";
import { notFound } from "next/navigation";
import { INSCRIPTION, Liste, Page, Points, Questions, Section, Tete } from "@/components/marketing/site/Page";
import { CONTENUS_METIERS } from "@/components/marketing/metiers/contenusMetiers";
import { DevisExemple } from "@/components/marketing/site/DevisExemple";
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
//   2. un chantier type en cartes : le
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


export default function PageMetier({ params }: { params: { slug: string } }) {
  const fiche = FICHE_PAR_SLUG[params.slug];
  if (!fiche) notFound();

  const contenu = fiche.redigee ? CONTENUS_METIERS[fiche.slug] : undefined;
  const exemple = EXEMPLES_METIERS.find((m) => m.id === fiche.id);
  const vitrine = METIERS_VITRINE.find((m) => m.id === fiche.id);
  const minuscule = fiche.nom.toLowerCase();
  const chemin = `/metiers/${fiche.slug}`;
  const proches = (contenu?.proches ?? []).map((s) => FICHE_PAR_SLUG[s]).filter(Boolean);

  const scene = contenu?.scene ?? "";

  return (
    <Page>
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
      <Tete
        titre={`Compyo pour ${fiche.article} ${minuscule}`}
        ariane={[{ nom: "Accueil", href: "/" }, { nom: "Métiers", href: "/metiers" }, { nom: fiche.nom }]}
        texte={
          contenu
            ? scene
            : `La page dédiée aux ${minuscule}s est en cours d’écriture. En attendant, voici ce que Compyo demande avant de chiffrer un chantier de ${minuscule}, et à quoi ressemble le devis qui en sort.`
        }
      >
        <div className="k-actions">
          <Link href={INSCRIPTION} className="k-bouton">
            Essayer gratuitement
          </Link>
        </div>
        <p className="k-aide">Gratuit pendant la bêta, sans carte bancaire.</p>
      </Tete>

      <Section
        titre="Un chantier, du message au devis"
        id="exemple"
        pleine
        intro="Le client écrit, vous dictez sur place, le devis est préparé avec vos prix. Vous relisez, vous envoyez."
      >
        <div className="k-chantier">
          <div className="k-pile">
            <div className="k-carte">
              <div className="k-bloc">
                <p className="k-qui">Un client</p>
                <p>{fr(MESSAGES_METIERS[fiche.id])}</p>
              </div>
              {vitrine && (
                <div className="k-bloc">
                  <p className="k-qui">Sur place, vous dictez</p>
                  <p>«&nbsp;{fr(vitrine.dictee)}&nbsp;»</p>
                </div>
              )}
            </div>
            {exemple && (
              <div>
                <h3 className="k-petit-titre">Avant de chiffrer, Compyo vous rappelle de vérifier</h3>
                <Liste points={exemple.checklist} />
              </div>
            )}
          </div>
          {exemple && (
            <div>
              <DevisExemple titre={fr(exemple.chantier)} lignes={exemple.lignes} tvaPct={exemple.tvaPct} />
              <p className="k-aide">Un exemple, pas un tarif&nbsp;: dans Compyo, vous réglez vos prix.</p>
            </div>
          )}
        </div>
      </Section>

      {contenu && (
        <Section titre="Ce que ça change" id="change">
          <Points liste={contenu.points} />
        </Section>
      )}

      {contenu && (
        <Section titre="Vos questions" id="questions">
          <Questions liste={contenu.faq} />
        </Section>
      )}

      {proches.length > 0 && (
        <Section titre="Vous faites aussi autre chose ?" id="proches">
          <ul className="k-metiers">
            {proches.map((p) => (
              <li key={p.slug}>
                <Link href={`/metiers/${p.slug}`}>{p.nom}</Link>
              </li>
            ))}
            <li>
              <Link href="/metiers">Tous les métiers</Link>
            </li>
          </ul>
        </Section>
      )}
    </Page>
  );
}

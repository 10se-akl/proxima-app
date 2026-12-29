import type { Metadata } from "next";
import Link from "@/components/marketing/site/Lien";
import { Page, Section, Tete } from "@/components/marketing/site/Page";

// ============================================================
// La page introuvable (25/09). Avant : la page par défaut de Next.js, en
// anglais (« This page could not be found »), sans en-tête ni lien. Un
// visiteur arrivé par un vieux lien repartait ; un moteur n'y trouvait
// rien à suivre. Next répond toujours 404 et ajoute « noindex ».
// ============================================================

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false, follow: true },
};

const PISTES = [
  { href: "/", titre: "L’accueil", texte: "Ce que fait Compyo, en une journée d’artisan." },
  { href: "/metiers", titre: "Votre métier", texte: "Électricien, plombier, maçon, couvreur… métier par métier." },
  { href: "/questions-frequentes", titre: "Questions fréquentes", texte: "Les réponses courtes aux questions des artisans." },
];

export default function PageIntrouvable() {
  return (
    <Page appel={false}>
      <Tete
        titre="Cette page n’existe pas, ou plus"
        texte="Le lien est peut-être ancien, ou l’adresse a une faute de frappe."
      />
      <Section
        titre="Où reprendre"
        id="reprendre"
        intro={
          <>
            Un lien cassé sur le site&nbsp;? <Link href="/contact">Signalez-le</Link>, il sera corrigé.
          </>
        }
      >
        <ul className="k-pistes">
          {PISTES.map((p) => (
            <li key={p.href}>
              <Link href={p.href}>{p.titre}</Link>
              <p>{p.texte}</p>
            </li>
          ))}
        </ul>
      </Section>
    </Page>
  );
}

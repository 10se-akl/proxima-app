import type { Metadata } from "next";
import Link from "@/components/marketing/fil/Lien";
import { PageFil, TitrePage } from "@/components/marketing/fil/Fil";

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
    <PageFil appel={false}>
      <TitrePage question="Cette page existe ?" reponse="Non, ou plus.">
        <p className="fil-accroche">Le lien est peut-être ancien, ou l’adresse a une faute de frappe.</p>
      </TitrePage>
      <section className="fil-section fil-cadre">
        <h2 className="fil-h2">Où reprendre</h2>
        <dl className="fil-fiche">
          {PISTES.map((p) => (
            <div key={p.href}>
              <dt>
                <Link href={p.href} className="fil-lien-seul">
                  {p.titre}
                </Link>
              </dt>
              <dd>{p.texte}</dd>
            </div>
          ))}
        </dl>
        <p style={{ marginTop: 18 }}>
          Un lien cassé sur le site&nbsp;? <Link href="/contact">Signalez-le</Link>, il sera corrigé.
        </p>
      </section>
    </PageFil>
  );
}

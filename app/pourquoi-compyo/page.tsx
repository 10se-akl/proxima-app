import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Bulle, Dit, Fil, Moment, PageFil, TitrePage } from "@/components/marketing/fil/Fil";

export const metadata: Metadata = metaPage({
  titre: "Pourquoi Compyo : un copilote, pas un remplaçant",
  description:
    "Compyo ne remplace pas les artisans, il supprime les tâches répétitives : il propose, l'artisan décide et garde toujours le contrôle.",
  chemin: "/pourquoi-compyo",
});

// ============================================================
// /pourquoi-compyo (« Le fil », 28/12/2026) — la réponse à la méfiance :
// « ça va faire mon travail à ma place ? ». Les quatre ennuis que Compyo
// vise, puis les trois choses qu'il ne décidera jamais.
// ============================================================
const ENNUIS = [
  {
    titre: "Les appels qui coupent le chantier",
    texte: "En pleine pose, il faut poser les outils, répondre, puis retrouver le fil. Ça ne se voit sur aucun planning.",
  },
  {
    titre: "Les devis refaits le soir",
    texte: "Retrouver de mémoire ce qui a été vu et mesuré le matin prend aussi longtemps que le devis lui-même.",
  },
  {
    titre: "Les photos perdues",
    texte: "Entre la galerie et trois conversations, celle du tableau électrique avant travaux ne se retrouve plus.",
  },
  {
    titre: "Les clients sans réponse",
    texte: "Personne ne l'a fait exprès. C'est souvent ce silence, plus que le prix, qui fait perdre un chantier.",
  },
];

export default function PourquoiCompyoPage() {
  return (
    <PageFil>
      <TitrePage
        question="Ça va faire mon métier à ma place ?"
        reponse="Non. Seulement les tâches qui se répètent."
      >
        <p className="fil-accroche">Compyo travaille avec les artisans. Pas à leur place.</p>
      </TitrePage>

      <section className="fil-section fil-cadre" aria-labelledby="titre-ennuis">
        <h2 id="titre-ennuis" className="fil-h2">
          Ce n&apos;est pas le métier qui est dur. C&apos;est tout ce qui l&apos;entoure.
        </h2>
        <div className="fil-grille">
          {ENNUIS.map((e) => (
            <div key={e.titre}>
              <h3>{e.titre}</h3>
              <p>{e.texte}</p>
            </div>
          ))}
        </div>
      </section>

      <Fil etiquette="Ce que Compyo ne décide jamais">
        <Moment>Ce que Compyo ne décide jamais</Moment>
        <Bulle de="client">
          <Dit>Le prix, c&apos;est l&apos;IA qui le fixe&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Non. Les prix sortent d&apos;un calcul fixe, à partir des postes et des règles que vous définissez. L&apos;IA
            propose les postes, jamais leur montant.
          </p>
        </Bulle>
        <Bulle de="client">
          <Dit>Et si elle se trompe&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Vous le voyez avant le client. Devis, messages, résumés&nbsp;: tout reste une proposition que vous corrigez,
            ajustez ou refusez avant l&apos;envoi.
          </p>
        </Bulle>
        <Bulle de="client">
          <Dit>Alors il me reste quoi&nbsp;?</Dit>
        </Bulle>
        <Bulle de="vous">
          <p>
            Votre métier. Lire un chantier, parler au client, décider. Compyo s&apos;occupe de ressaisir, de retrouver et
            de se souvenir.
          </p>
        </Bulle>
      </Fil>
    </PageFil>
  );
}

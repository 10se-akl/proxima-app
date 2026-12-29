import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { Page, Photo, Points, Section, Tete } from "@/components/marketing/site/Page";

export const metadata: Metadata = metaPage({
  titre: "Pourquoi Compyo ? Pas pour vous remplacer",
  description:
    "Compyo ne remplace pas les artisans, il supprime les tâches répétitives : il propose, l’artisan décide et garde toujours le contrôle.",
  chemin: "/pourquoi-compyo",
});

// ============================================================
// /pourquoi-compyo — la réponse à la méfiance :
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
    texte: "Personne ne l’a fait exprès. C’est souvent ce silence, plus que le prix, qui fait perdre un chantier.",
  },
];

export default function PourquoiCompyoPage() {
  return (
    <Page>
      <Tete
        titre="Compyo ne fait pas votre métier à votre place"
        texte="Il s’occupe seulement des tâches qui se répètent. Compyo travaille avec les artisans, pas à leur place."
        cote={
          <Photo nom="depart" grand={1000} cadrage="50% 20%" alt="Un artisan descend de sa camionnette, le matin." prioritaire />
        }
      />

      <Section titre="Ce n’est pas le métier qui est dur" id="ennuis" intro="C’est tout ce qui l’entoure.">
        <Points liste={ENNUIS} />
      </Section>

      <Section titre="Ce que Compyo ne décide jamais" id="decide">
        <Points
          liste={[
            {
              titre: "Le prix",
              texte:
                "Les prix sortent d’un calcul fixe, à partir des postes et des règles que vous définissez. L’IA propose les postes, jamais leur montant.",
            },
            {
              titre: "Ce qui part chez le client",
              texte:
                "Si elle se trompe, vous le voyez avant lui. Devis, messages, résumés : tout reste une proposition que vous corrigez, ajustez ou refusez avant l’envoi.",
            },
            {
              titre: "Votre métier",
              texte:
                "Lire un chantier, parler au client, décider : c’est vous. Compyo s’occupe de ressaisir, de retrouver et de se souvenir.",
            },
          ]}
        />
      </Section>
    </Page>
  );
}

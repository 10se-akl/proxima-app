import type { Metadata } from "next";
import { metaPage } from "@/lib/seo";
import { PageFil, TitrePage } from "@/components/marketing/fil/Fil";
import { AssistantInstallation } from "@/components/pwa/AssistantInstallation";

// ============================================================
// /installer (20/09) — une adresse fixe pour installer Compyo, qu'on peut
// envoyer telle quelle à un artisan par SMS ou WhatsApp. Voir le pourquoi
// dans components/pwa/AssistantInstallation.tsx : jusqu'ici, le seul
// point d'entrée était une carte qui ne s'affiche qu'une fois par
// navigateur, donc plus rien du tout pour qui l'avait déjà fermée.
// ============================================================

// 25/09 — metaPage : adresse canonique et aperçu de partage propres à
// la page (avant, ils étaient hérités de l'accueil). Voir lib/seo.ts.
export const metadata: Metadata = metaPage({
  titre: "Installer l'application",
  description:
    "Installez Compyo sur votre téléphone ou votre ordinateur : un appui depuis votre écran d'accueil, sans passer par le navigateur.",
  chemin: "/installer",
  indexer: false,
});

export default function InstallerPage() {
  return (
    <PageFil appel={false}>
      <TitrePage question="Ça s’installe comment ?" reponse="Depuis cette page, sans magasin d’applications.">
        <p className="fil-accroche">
          Rien de lourd à télécharger. Compyo s&apos;ouvre ensuite d&apos;un appui. Il lui faut du réseau pour afficher
          vos projets.
        </p>
      </TitrePage>
      <div style={{ paddingBlock: "20px 56px" }}>
        <AssistantInstallation />
      </div>
    </PageFil>
  );
}

import type { Metadata } from "next";
import Link from "@/components/marketing/site/Lien";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CadreCompte } from "@/components/marketing/site/CadreCompte";
import { BoutonDeconnexionAttente } from "./BoutonDeconnexionAttente";

// ============================================================
// Candidature en cours d'examen (Module 43, 21/09).
//
// Là où arrive un artisan dont le compte existe mais n'est pas encore
// accepté : juste après sa candidature, et chaque fois qu'il essaie
// d'entrer dans l'app avant la réponse (middleware.ts l'y renvoie).
//
// Le statut est relu à chaque affichage via getUser(), qui interroge le
// serveur d'authentification : dès qu'Axel a accepté, recharger cette
// page suffit à entrer — pas besoin de se déconnecter et reconnecter.
// ============================================================

export const metadata: Metadata = {
  title: "Liste d’attente",
  robots: { index: false, follow: false },
};

// Toujours relu à la demande : une page mise en cache pourrait montrer
// « en cours d'examen » à quelqu'un qui vient d'être accepté.
export const dynamic = "force-dynamic";

export default async function CandidatureEnCoursPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  if (user.app_metadata?.acces !== "en_attente") redirect("/dashboard");

  const prenom = typeof user.user_metadata?.prenom === "string" ? user.user_metadata.prenom : null;

  return (
    // 12/11 — accès immédiat : on n'arrive ici que si la bêta est complète
    // (20 places, lib/candidatures/places.ts) ou si l'ouverture automatique a
    // raté. Axel ouvre le compte à la main.
    <CadreCompte
      titre="Vous êtes sur la liste d’attente."
      texte={`Merci${prenom ? `, ${prenom}` : ""} : votre compte est créé.`}
      retour={{ href: "/", texte: "Accueil" }}
    >
      <div className="space-y-4">
        <p>
          Les places de la bêta sont prises pour l’instant. Dès qu’une place s’ouvre, votre compte est
          ouvert et vous recevez un email.
        </p>
        <p className="break-words">
          Vous vous connecterez alors avec <strong>{user.email}</strong> et le mot de passe que vous avez choisi.
        </p>
        <BoutonDeconnexionAttente />
      </div>
    </CadreCompte>
  );
}

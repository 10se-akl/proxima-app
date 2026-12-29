"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Field } from "@/components/ui/Input";
import { CadreCompte } from "@/components/marketing/site/CadreCompte";

// ============================================================
// Mot de passe oublié (Module 43, 21/09).
//
// Devenu indispensable avec la nouvelle demande d'accès : l'artisan choisit
// son mot de passe en candidatant, et ne s'en sert que quelques jours plus
// tard, une fois accepté. Avant, il le choisissait le jour même de son
// acceptation. Sans cette page, un mot de passe oublié entre-temps
// bloquait l'accès pour de bon.
//
// L'email est envoyé par Supabase Auth lui-même (comme les invitations),
// pas par Resend : il fonctionne sans domaine d'envoi configuré. Le lien
// mène à /definir-mot-de-passe, déjà autorisé comme adresse de retour.
//
// Même réponse que le compte existe ou non : sinon ce formulaire
// servirait à tester quelles adresses ont un compte Compyo.
// ============================================================

export default function MotDePasseOubliePage() {
  const [email, setEmail] = useState("");
  const [envoye, setEnvoye] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function envoyer(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setChargement(true);
    const { error } = await createClient().auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/definir-mot-de-passe`,
    });
    setChargement(false);

    // Seule une limite d'envoi mérite d'être dite : c'est la seule erreur
    // sur laquelle l'artisan peut agir (attendre). Toute autre erreur est
    // traitée comme un succès, pour ne rien révéler sur l'adresse.
    if (error && /rate|limit|too many/i.test(error.message)) {
      setErreur("Trop de demandes d’un coup. Réessayez dans quelques minutes.");
      return;
    }
    setEnvoye(true);
  }

  return (
    <CadreCompte titre="Mot de passe oublié" retour={{ href: "/login", texte: "Connexion" }}>
      {envoye ? (
        <div className="space-y-3">
          <p>
            Si un compte existe pour <span className="font-medium text-ink">{email}</span>, un email
            vient de partir avec un lien pour choisir un nouveau mot de passe.
          </p>
          <p className="text-steel">
            Ouvrez-le sur ce même téléphone ou ordinateur. Pensez à regarder dans les courriers
            indésirables.
          </p>
        </div>
      ) : (
        <form onSubmit={envoyer} className="flex flex-col gap-5">
          <p>
            Indiquez l’email de votre compte : vous recevrez un lien pour en choisir un
            nouveau.
          </p>
          <Field
            label="Email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {erreur && <p className="text-base font-medium text-signal-fonce" role="alert">{erreur}</p>}
          <button type="submit" disabled={chargement} className="k-bouton w-full">
            {chargement ? "Envoi…" : "Recevoir un lien"}
          </button>
        </form>
      )}
    </CadreCompte>
  );
}

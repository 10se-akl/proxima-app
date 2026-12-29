"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "@/components/marketing/site/Lien";
import { createClient } from "@/lib/supabase/client";
import { Field } from "@/components/ui/Input";
import { CadreCompte } from "@/components/marketing/site/CadreCompte";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErreur(null);
    setChargement(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: motDePasse,
    });

    if (error) {
      setChargement(false);
      // 27/09 — Une coupure réseau n'est pas un mauvais mot de passe : le
      // dire évite de le retaper pour rien sur un chantier mal couvert.
      setErreur(
        error.status === 400 || error.status === 401
          ? "Email ou mot de passe incorrect."
          : "Connexion impossible pour le moment. Vérifiez votre réseau et réessayez."
      );
      return;
    }

    // L'écran demandé avant la connexion (notification, lien) : uniquement
    // un chemin interne de l'application, jamais une adresse extérieure.
    // Le bouton reste désactivé jusqu'à la navigation (pas de double envoi).
    const suite = new URLSearchParams(window.location.search).get("suite");
    router.push(suite && /^\/dashboard(\/|\?|$)/.test(suite) && !suite.startsWith("//") ? suite : "/dashboard");
    router.refresh();
  }

  return (
    <CadreCompte titre="Se connecter">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field
          label="Email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Field
          label="Mot de passe"
          type="password"
          required
          autoComplete="current-password"
          value={motDePasse}
          onChange={(e) => setMotDePasse(e.target.value)}
        />

        {erreur && <p className="text-base font-medium text-signal-fonce" role="alert">{erreur}</p>}

        <button type="submit" disabled={chargement} className="k-bouton w-full">
          {chargement ? "Connexion…" : "Se connecter"}
        </button>
        <Link href="/mot-de-passe-oublie" className="flex min-h-12 items-center justify-center font-semibold text-lien underline underline-offset-4">
          Mot de passe oublié ?
        </Link>
      </form>

      <p className="mt-4 text-center">
        Pas encore de compte ?{" "}
        <Link
          href="/demander-acces"
          className="inline-flex min-h-12 items-center font-semibold text-lien underline underline-offset-4"
        >
          Créer mon compte gratuit
        </Link>
      </p>
    </CadreCompte>
  );
}

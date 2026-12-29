"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BOUTON_ALERTE, BOUTON_PLEIN, ERREUR } from "@/components/ui/recettes";
import type { Candidature } from "@/types";

export function ActionsCandidature({ candidature }: { candidature: Candidature }) {
  const router = useRouter();
  const [chargement, setChargement] = useState<"accepter" | "refuser" | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  // Message à ne pas rater après une action réussie — typiquement : « accès
  // ouvert, mais aucun email n'est parti, préviens-le toi-même ».
  const [info, setInfo] = useState<string | null>(null);

  // Module 43 (21/09) — une candidature avec compte (nouveau formulaire)
  // et une ancienne (sans compte) ne font pas la même chose : le texte de
  // confirmation doit dire exactement ce qui va se passer.
  const avecCompte = Boolean(candidature.user_id);

  async function agir(action: "accepter" | "refuser") {
    // Confirmation explicite avant d'agir : accepter ouvre réellement un
    // accès, refuser est définitif (pas de "annuler" ensuite) — un clic
    // accidentel ne doit jamais suffire.
    const nom = `${candidature.prenom} ${candidature.nom}`;
    const confirme = window.confirm(
      action === "accepter"
        ? avecCompte
          ? `Accepter ${nom} ? Son compte est ouvert immédiatement : il se connecte avec le mot de passe qu'il a choisi. Un email de confirmation part si l'envoi d'emails est configuré (sinon, tu le préviens toi-même).`
          : `Accepter ${nom} ? Un compte Compyo sera créé et un email d'invitation lui sera envoyé immédiatement.`
        : avecCompte
          ? `Refuser ${nom} ? Son compte sera supprimé. Cette action est définitive.`
          : `Refuser ${nom} ? Cette action est définitive.`
    );
    if (!confirme) return;
    setInfo(null);

    setErreur(null);
    setChargement(action);

    const res = await fetch(`/api/admin/candidatures/${candidature.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });

    setChargement(null);

    const data = await res.json().catch(() => null);
    if (!res.ok) {
      setErreur(data?.error ?? "Action impossible. Réessayez.");
      return;
    }
    // 13/10 — après router.refresh(), la carte change de liste (« En
    // attente » → « Traitées ») et ce composant est remonté à neuf : le
    // message était perdu avant d'être lu. On l'affiche d'abord, dans une
    // fenêtre qu'il faut fermer.
    if (data?.info) {
      setInfo(data.info);
      window.alert(data.info);
    }

    router.refresh();
  }

  // La carte n'affiche ces boutons que pour une inscription en attente.
  if (candidature.statut !== "pending") return info ? <p role="status">{info}</p> : null;

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => agir("accepter")} disabled={chargement !== null} className={BOUTON_PLEIN}>
          {chargement === "accepter" ? "Ouverture…" : "Ouvrir son compte"}
        </button>
        <button type="button" onClick={() => agir("refuser")} disabled={chargement !== null} className={BOUTON_ALERTE}>
          {chargement === "refuser" ? "Refus…" : "Refuser"}
        </button>
      </div>
      {erreur && (
        <p role="alert" className={ERREUR}>
          {erreur}
        </p>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CLE_NE_PAS_MESURER } from "@/components/MesureAudience";
import { BOUTON_CREUX, BOUTON_TEXTE_DISCRET, ERREUR, TITRE_CARTE } from "@/components/ui/recettes";

// ============================================================
// Les deux réglages de /admin/statistiques (22/09) — pour que les tests
// d'Axel ne faussent rien.
// ============================================================

/** Exclure (ou réintégrer) un compte de toutes les statistiques d'usage. */
export function InterrupteurExclusion({
  organisationId,
  exclu,
  verrouille,
}: {
  organisationId: string;
  exclu: boolean;
  // Le compte d'Axel est toujours exclu : pas de bouton pour l'inclure.
  verrouille?: boolean;
}) {
  const router = useRouter();
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(false);

  if (verrouille) {
    return <span className="text-base text-steel">Toujours exclu (ton compte)</span>;
  }

  async function basculer() {
    setEnCours(true);
    setErreur(false);
    const res = await fetch("/api/admin/statistiques/exclusion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ organisationId, exclu: !exclu }),
    }).catch(() => null);
    setEnCours(false);
    if (!res?.ok) {
      setErreur(true);
      return;
    }
    router.refresh();
  }

  return (
    <span className="flex flex-wrap items-center gap-x-3">
      {erreur && <span role="alert" className={`${ERREUR} !mt-0`}>Échec, réessaie</span>}
      <button
        type="button"
        onClick={basculer}
        disabled={enCours}
        className={BOUTON_TEXTE_DISCRET}
      >
        {enCours ? "…" : exclu ? "Réintégrer" : "Exclure (compte de test)"}
      </button>
    </span>
  );
}

/** Ne plus compter les visites de CET appareil (navigateur). À activer sur
 *  chaque téléphone et ordinateur avec lesquels Axel teste le site. */
export function InterrupteurAppareil() {
  const [exclu, setExclu] = useState<boolean | null>(null);

  useEffect(() => {
    try {
      setExclu(window.localStorage.getItem(CLE_NE_PAS_MESURER) === "1");
    } catch {
      setExclu(false);
    }
  }, []);

  function basculer() {
    try {
      if (exclu) window.localStorage.removeItem(CLE_NE_PAS_MESURER);
      else window.localStorage.setItem(CLE_NE_PAS_MESURER, "1");
      setExclu(!exclu);
    } catch {
      // Stockage bloqué (navigation privée stricte) : rien à faire.
    }
  }

  if (exclu === null) return null;
  return (
    <div>
      <p className={TITRE_CARTE}>{exclu ? "Cet appareil n'est pas compté." : "Cet appareil est compté."}</p>
      <p className="mb-5 mt-1.5 text-[17px] leading-snug text-steel">
        Quand tu es connecté, tes visites sont déjà ignorées. Ce réglage couvre celles où tu ne l&apos;es pas, sur ce navigateur précisément.
      </p>
      <button
        type="button"
        onClick={basculer}
        className={BOUTON_CREUX}
      >
        {exclu ? "Compter à nouveau" : "Ne plus compter cet appareil"}
      </button>
    </div>
  );
}

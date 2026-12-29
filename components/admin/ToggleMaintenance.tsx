"use client";

import { useState } from "react";
import { BOUTON_CREUX, BOUTON_PLEIN, ERREUR, PANNEAU_NUIT, PANNEAU_VOUS } from "@/components/ui/recettes";

// ============================================================
// Bouton on/off pour l'écran de maintenance (voir app/api/admin/maintenance
// et middleware.ts). Effet immédiat, sans redéploiement : le middleware lit
// le flag en base à chaque requête, en "no-store".
// ============================================================
export function ToggleMaintenance({ actifInitial }: { actifInitial: boolean }) {
  const [actif, setActif] = useState(actifInitial);
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState<string | null>(null);

  async function basculer() {
    setEnCours(true);
    setErreur(null);
    // Un message par cause (22/09) : le même « Réessayez » pour tout avait
    // laissé Axel bloqué derrière sa propre maintenance sans savoir quoi
    // faire. /login n'est jamais masqué par la maintenance (middleware.ts) :
    // se reconnecter reste toujours possible.
    try {
      const res = await fetch("/api/admin/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ actif: !actif }),
        cache: "no-store",
      });
      if (res.status === 401 || res.status === 403) {
        setErreur("session");
        return;
      }
      if (!res.ok) {
        const corps = await res.json().catch(() => null);
        setErreur(`Le serveur a refusé (erreur ${res.status}${corps?.detail ? ` : ${corps.detail}` : ""}). Réessayez dans un instant.`);
        return;
      }
      setActif(!actif);
    } catch {
      setErreur("Pas de connexion au serveur. Vérifiez le réseau puis réessayez.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div>
      <div className={actif ? PANNEAU_NUIT : PANNEAU_VOUS}>
        <p role="status" className="font-display text-[clamp(2.25rem,9vw,4rem)] font-extrabold leading-[0.92] tracking-[-0.03em]">
          {actif ? "Compyo est fermé." : "Compyo est ouvert."}
        </p>
        <p className="mt-3 text-[19px]">
          {actif ? "Tout le monde, sauf toi, voit l'écran de maintenance." : "Tout le monde y accède normalement."}
        </p>
        <button type="button" onClick={basculer} disabled={enCours} className={`mt-6 ${actif ? BOUTON_PLEIN : BOUTON_CREUX}`}>
          {enCours ? "Un instant…" : actif ? "Rouvrir Compyo" : "Fermer pour maintenance"}
        </button>
      </div>
      {erreur === "session" ? (
        <p role="alert" className={ERREUR}>
          Ta session n&apos;est plus reconnue sur cet appareil.{" "}
          <a href="/login" className="underline underline-offset-2">
            Reconnecte-toi
          </a>{" "}
          (la page de connexion reste ouverte pendant la maintenance), puis réessaie.
        </p>
      ) : (
        erreur && (
          <p role="alert" className={ERREUR}>
            {erreur}
          </p>
        )
      )}
    </div>
  );
}

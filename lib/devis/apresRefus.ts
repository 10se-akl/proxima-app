import type { SupabaseClient } from "@supabase/supabase-js";
import { statutApresRefus, type ProjetEngage, type VersionDevis } from "@/lib/devis/versions";

// 29/12 — Une nouvelle version refusée, en cours de chantier : le projet
// reprend l'état que l'accord précédent lui donnait (voir statutApresRefus).
// Partagé par les deux chemins du refus : l'artisan qui le note, et le client
// qui refuse depuis son lien. Le refus est déjà enregistré quand on arrive
// ici : un échec est consigné, jamais montré comme un refus raté.
export async function reprendreApresRefus(client: SupabaseClient, devisRefuseId: string, demandeId: string): Promise<void> {
  const [{ data: projet, error: e1 }, { data: versions, error: e2 }] = await Promise.all([
    client.from("demandes").select("statut, accepte_le, demarre_le, termine_le").eq("id", demandeId).maybeSingle(),
    client.from("devis").select("id, statut, created_at, envoye_le, signe_le").eq("demande_id", demandeId),
  ]);
  if (e1 || e2 || !projet) {
    console.error("Reprise du chantier après refus : lecture impossible", e1 ?? e2);
    return;
  }
  const statut = statutApresRefus(
    projet as ProjetEngage,
    ((versions ?? []) as VersionDevis[]).filter((v) => v.id !== devisRefuseId)
  );
  if (!statut) return;
  const { error } = await client.from("demandes").update({ statut }).eq("id", demandeId).eq("statut", "devis_envoye");
  if (error) console.error("Reprise du chantier après refus : écriture impossible", error);
}

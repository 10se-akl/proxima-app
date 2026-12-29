"use client";

import { etapeDe, lieuDe, quoiDe } from "@/lib/projetAffichage";
import { LigneProjet } from "@/components/accueil/LigneProjet";
import type { Projet } from "@/types";

export const LABEL_STATUT: Record<Projet["statut"], string> = {
  nouveau: "Nouveau",
  analyse: "Notes résumées",
  devis_genere: "Devis généré",
  devis_envoye: "Devis envoyé",
  accepte: "Accepté",
  en_cours: "Chantier en cours",
  termine: "Terminé",
};

// ============================================================
// Un projet de la liste : la même ligne que « Mes projets » sur l'accueil.
// Clôturer un chantier se fait depuis la fiche (menu « … ») ou quand
// l'accueil le demande, jamais d'un pouce sur la liste (27/09).
// ============================================================
export function DemandeCard({
  demande,
  photo = null,
  info = null,
}: {
  demande: Projet;
  /** URL signée de la première photo. */
  photo?: string | null;
  /** « Rendez-vous demain à 9h ». */
  info?: string | null;
}) {
  return (
    <LigneProjet
      p={{
        id: demande.id,
        nom: demande.nom_client,
        quoi: quoiDe(demande),
        lieu: lieuDe(demande.adresse_client),
        etape: etapeDe(demande.statut).libelle,
        statut: demande.statut,
        info,
        telephone: demande.telephone_client,
        adresse: demande.adresse_client,
        photo,
        urgent: demande.priorite === "urgent" && demande.statut !== "termine",
      }}
    />
  );
}

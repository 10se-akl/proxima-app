export const JOURS_PALIER_1 = 5;
export const JOURS_PALIER_2 = 10;

/**
 * La relance à proposer pour un devis sans réponse, ou null.
 *
 * 29/12 — Si la première relance (5 jours) n'a jamais pu partir et que la
 * seconde (10 jours) est faite, on n'y revient plus : la douce arrivait le
 * lendemain de la dernière.
 */
export function palierRelance(
  devis: { notifie_relance_j5_le?: string | null; notifie_relance_j10_le?: string | null },
  joursDepuis: number
): 5 | 10 | null {
  if (devis.notifie_relance_j10_le) return null;
  if (joursDepuis >= JOURS_PALIER_2) return 10;
  if (joursDepuis >= JOURS_PALIER_1 && !devis.notifie_relance_j5_le) return 5;
  return null;
}

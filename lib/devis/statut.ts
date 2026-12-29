// ============================================================
// Où en est un devis, en un mot — partagé par la liste des devis, l'espace
// devis et la fiche projet.
//
// Le statut du devis (en base) ne distingue pas "envoyé, en attente" de
// "envoyé, accepté" — c'est le projet qui porte l'acceptation. On combine
// les deux pour donner une vraie photo de la situation, sans obliger
// l'artisan à comprendre la mécanique interne.
// ============================================================

/** La couleur du mot : vert, c'est validé ; ambre, c'est à faire ; sinon
 *  neutre (components/ui/recettes.ts). */
export type TonDevis = "neutre" | "succes" | "attention";

export type DevisPourStatut = {
  statut: "brouillon" | "a_valider" | "envoye" | "refuse";
  notifie_relance_j5_le?: string | null;
  notifie_relance_j10_le?: string | null;
};

const PROJET_ENGAGE = ["accepte", "en_cours", "termine"];

export function devisAccepte(d: DevisPourStatut, statutProjet: string | null | undefined): boolean {
  return d.statut === "envoye" && PROJET_ENGAGE.includes(statutProjet ?? "");
}

export function statutAffiche(
  d: DevisPourStatut,
  statutProjet: string | null | undefined
): { texte: string; ton: TonDevis } {
  if (d.statut === "brouillon") return { texte: "Brouillon", ton: "neutre" };
  if (d.statut === "a_valider") return { texte: "À envoyer", ton: "attention" };
  if (d.statut === "refuse") return { texte: "Refusé", ton: "neutre" };
  // 22/10 (panels) — vert, « le vert c'est oui ».
  if (devisAccepte(d, statutProjet)) return { texte: "Accepté", ton: "succes" };
  // Relance (11/09) — le devis est toujours en attente, mais l'artisan a
  // déjà reçu une proposition de relance (voir app/api/cron/relance-devis).
  // "Relancé" signifie ici "relance proposée à l'artisan" — Compyo n'envoie
  // jamais rien de lui-même au client.
  // Refonte (02/10, duel F lot 1) — « Relancé J+5 » laissait croire que le
  // client avait été relancé ; c'est l'artisan qui a été prévenu. L'étiquette
  // dit ce qu'on sait : le client n'a pas répondu.
  if (d.notifie_relance_j10_le) return { texte: "Sans réponse · 10 j", ton: "neutre" };
  if (d.notifie_relance_j5_le) return { texte: "Sans réponse · 5 j", ton: "neutre" };
  return { texte: "En attente", ton: "neutre" };
}

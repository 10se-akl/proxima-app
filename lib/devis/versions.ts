// ============================================================
// Plusieurs versions d'un même devis (12/11).
//
// « Nouvelle version » crée un second devis sur le même projet, l'original
// reste intact. Avant cette règle, trois choses pouvaient mal tourner :
// - le client signait l'ANCIEN lien (encore dans ses SMS) alors qu'une
//   version plus récente lui avait été envoyée ;
// - la fiche facturait toujours la DERNIÈRE version, même si le client
//   avait signé la précédente (ou même un brouillon jamais envoyé) ;
// - un acompte facturé sur la version 1 n'était pas déduit du solde de la
//   version 2 : le client payait deux fois l'acompte.
//
// Fonctions pures, sans base : les mêmes règles servent à la fiche (écran)
// et aux routes serveur. Tests : lib/devis/versions.test.mjs.
// ============================================================

export type VersionDevis = {
  id: string;
  statut: string;
  created_at: string;
  envoye_le: string | null;
  signe_le: string | null;
};

const temps = (iso: string | null) => (iso ? new Date(iso).getTime() : 0);

/**
 * Le devis que l'on facture sur un projet accepté : celui que le client a
 * signé en ligne s'il y en a un (le plus récent), sinon la dernière version
 * envoyée (acceptation notée à la main par l'artisan). Jamais un brouillon
 * ni un devis refusé : ils n'ont pas été acceptés.
 *
 * 29/12 — `accepteLe` (demandes.accepte_le) : la v1 a été signée en ligne, la
 * v2 envoyée ensuite et acceptée de vive voix (l'artisan touche « Accepté »).
 * L'accord date d'après l'envoi de la v2, et la v1 ne pouvait plus se signer :
 * c'est la v2 que l'on facture. Sans cela, on facturait l'ancien montant.
 */
export function choisirDevisAFacturer<T extends VersionDevis>(versions: T[], accepteLe: string | null = null): T | null {
  const signes = versions.filter((v) => v.signe_le);
  if (accepteLe && signes.length > 0) {
    const accepteeDeViveVoix = versions.find(
      (v) =>
        v.statut === "envoye" &&
        !v.signe_le &&
        !estRemplace(v, versions) &&
        temps(accepteLe) > temps(v.envoye_le ?? v.created_at) &&
        signes.every((s) => temps(s.signe_le) < temps(v.envoye_le ?? v.created_at))
    );
    if (accepteeDeViveVoix) return accepteeDeViveVoix;
  }
  if (signes.length > 0) {
    return signes.reduce((a, b) => (temps(b.signe_le) > temps(a.signe_le) ? b : a));
  }
  const envoyes = versions.filter((v) => v.statut === "envoye");
  if (envoyes.length === 0) return null;
  return envoyes.reduce((a, b) =>
    temps(b.envoye_le ?? b.created_at) > temps(a.envoye_le ?? a.created_at) ? b : a
  );
}

/**
 * Vrai si ce devis, pas encore signé, a été remplacé : une autre version du
 * même projet a été envoyée au client APRÈS lui. Le client ne doit plus
 * pouvoir le signer depuis l'ancien lien.
 */
export function estRemplace<T extends VersionDevis>(devis: T, autresVersions: T[]): boolean {
  if (devis.signe_le) return false;
  const envoiCeDevis = temps(devis.envoye_le ?? devis.created_at);
  return autresVersions.some(
    (v) => v.id !== devis.id && v.statut === "envoye" && temps(v.envoye_le ?? v.created_at) > envoiCeDevis
  );
}

/**
 * Une autre version du même projet a déjà été signée par le client : celle-ci
 * ne l'a pas été. Sert à ne pas écrire « Vous avez validé le devis n° X »
 * sur la page d'une version que le client n'a jamais signée.
 */
export function autreVersionSignee<T extends VersionDevis>(devis: T, autresVersions: T[]): T | null {
  if (devis.signe_le) return null;
  return autresVersions.find((v) => v.id !== devis.id && v.signe_le) ?? null;
}

const ENGAGE = ["accepte", "en_cours", "termine"];

/**
 * Vrai si le client a déjà donné son accord sur une AUTRE version : sa page
 * ne propose alors plus de signer celle-ci.
 *
 * 29/12 — La page se contentait de « une autre version est signée ». Une
 * nouvelle version envoyée APRÈS une signature s'affichait donc « Remplacé »,
 * et le client ne pouvait ni la signer ni la refuser. Tant que le projet
 * attend une réponse, seule une signature postérieure à cet envoi ferme la page.
 */
export function accordSurAutreVersion<T extends VersionDevis>(
  devis: T,
  autresVersions: T[],
  projet: { statut: string; accepte_le: string | null }
): boolean {
  const autre = autreVersionSignee(devis, autresVersions);
  if (!autre) return false;
  if (ENGAGE.includes(projet.statut)) {
    const toutes = [devis, ...autresVersions.filter((v) => v.id !== devis.id)];
    return choisirDevisAFacturer(toutes, projet.accepte_le)?.id !== devis.id;
  }
  const envoi = temps(devis.envoye_le ?? devis.created_at);
  return autresVersions.some((v) => v.id !== devis.id && v.signe_le && temps(v.signe_le) >= envoi);
}

export type ProjetEngage = {
  statut: string;
  accepte_le: string | null;
  demarre_le: string | null;
  termine_le: string | null;
};

/**
 * 29/12 — Envoyer une nouvelle version pendant un chantier remet le projet à
 * « devis envoyé » : sans cela, le client ne pourrait pas la signer. S'il la
 * refuse, l'accord d'avant tient toujours : le projet reprend là où il en
 * était. Avant, il restait sur « Devis refusé », factures cachées.
 *
 * `restantes` : les versions du projet SANS celle qui vient d'être refusée.
 * Renvoie le statut à remettre, ou null s'il n'y a rien à changer.
 */
export function statutApresRefus(
  projet: ProjetEngage,
  restantes: VersionDevis[]
): "accepte" | "en_cours" | "termine" | null {
  if (projet.statut !== "devis_envoye" || !projet.accepte_le) return null;
  const accord = temps(projet.accepte_le);
  const envoyees = restantes.filter((v) => v.statut === "envoye");
  const avantAccord = (v: VersionDevis) => Boolean(v.signe_le) || temps(v.envoye_le ?? v.created_at) <= accord;
  // Une autre version attend encore sa réponse : on attend aussi.
  if (envoyees.length === 0 || envoyees.some((v) => !avantAccord(v))) return null;
  if (projet.termine_le && temps(projet.termine_le) >= temps(projet.demarre_le)) return "termine";
  return projet.demarre_le ? "en_cours" : "accepte";
}

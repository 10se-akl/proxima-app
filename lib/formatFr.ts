// ============================================================
// Dates et montants écrits par le SERVEUR (29/12).
//
// Vercel tourne en UTC : sans fuseau, une facture faite à 0 h 30 à Paris
// portait la date de la veille dans l'export du comptable, et le mail du
// bilan de novembre (qui commence le 1er à 0 h, heure de Paris) annonçait
// « octobre ». Tout texte écrit côté serveur passe par ici.
// ============================================================

export function dateFr(instant: Date | string, options: Intl.DateTimeFormatOptions = {}): string {
  return new Date(instant).toLocaleDateString("fr-FR", { timeZone: "Europe/Paris", ...options });
}

/** « 2026-10-06 », le jour qu'il est à Paris. */
export function jourIsoParis(instant: Date | string = new Date()): string {
  return new Intl.DateTimeFormat("fr-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(instant));
}

/** « 386,10 € », la virgule française, toujours deux décimales. */
export function montantFr(montant: number): string {
  return montant.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
}

/**
 * Le même jour, `mois` mois plus tard. Le 31 août + 6 mois donne le
 * 28 février, pas le 3 mars (setMonth déborde sur le mois suivant).
 */
export function ajouterMois(depuis: Date, mois: number): Date {
  const d = new Date(depuis);
  const jour = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + mois);
  d.setDate(Math.min(jour, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d;
}

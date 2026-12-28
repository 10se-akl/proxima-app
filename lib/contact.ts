/** L'adresse e-mail affichée sur le site. Un seul endroit à changer. */
export const EMAIL_CONTACT = "proxima.saas@gmail.com";

/** Un lien « écrire un e-mail », avec son objet déjà rempli. */
export function lienEmail(objet: string): string {
  return `mailto:${EMAIL_CONTACT}?subject=${encodeURIComponent(objet)}`;
}

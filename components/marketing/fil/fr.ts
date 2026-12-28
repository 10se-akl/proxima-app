/** La typographie française d'un texte affiché : l'apostrophe courbe, et une
 *  espace insécable là où une ligne ne doit pas se couper (« 20 places »,
 *  « mon métier ? », « 5,5 % »), ni après un tiret (« repère-t-il »). Pour les textes qui viennent d'une liste ;
 *  dans le JSX, on écrit directement &nbsp;. */
export function fr(texte: string): string {
  return texte
    .replace(/(?<=\p{L})'(?=\p{L})/gu, "’")
    .replace(/(\d)h(\d\d)/g, "$1\u00a0h\u00a0$2")
    .replace(/ (?=[?!:;»%€])/g, "\u00a0")
    .replace(/« /g, "«\u00a0")
    .replace(/-(t-)?(?=(ils?|elles?|on|vous|je|ce)(?!\p{L}))/gu, (tiret) => tiret.replace(/-/g, "-\u2060"))
    .replace(/(\d) (?=(h|m²|m2|cm|mm|m|ans|jours|places|métiers|mois|mètres|litres|heures)(?![\p{L}\d]))/gu, "$1\u00a0");
}

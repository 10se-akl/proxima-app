// ============================================================
// Le premier message d'un client, métier par métier (« Le fil »,
// 28/12/2026) : ce qui ouvre la conversation de chaque page /metiers/[slug].
//
// Des exemples inventés, dits comme tels sur le site. Chacun colle à la
// dictée (vitrine/metiers/donnees.ts) et au devis d'exemple
// (exemplesMetiers.ts) du même métier : le message, la note et le devis
// racontent le même chantier.
// ============================================================

/** Clé : l'identifiant du métier (FicheMetier.id). */
export const MESSAGES_METIERS: Record<string, string> = {
  plombier: "Bonjour, mon chauffe-eau fuit et je n’ai plus d’eau chaude. Vous pouvez passer cette semaine ?",
  electricien: "Bonjour, le tableau de la maison est d’origine et ça disjoncte souvent. Vous faites les mises aux normes ?",
  chauffagiste: "Bonjour, la chaudière est en panne depuis ce matin. Il fait 14 dans la maison.",
  climaticien: "Bonjour, il fait 29 dans les deux chambres. On voudrait une clim avant l’été.",
  macon: "Bonjour, on aimerait ouvrir le mur du séjour. Je crois qu’il est porteur. Vous pouvez venir voir ?",
  terrassier: "Bonjour, on veut faire une terrasse de 30 m² derrière la maison. Il faudrait décaisser.",
  facadier: "Bonjour, notre façade sur rue est fissurée et toute noire. Vous passez faire un devis ?",
  couvreur: "Bonjour, j’ai une tache au plafond qui grandit. Je pense que ça vient du toit.",
  charpentier: "Bonjour, il y a de la sciure par terre au grenier, sous les chevrons. C’est grave ?",
  menuisier: "Bonjour, j’ai trois fenêtres en bois à changer, elles ferment mal. Vous pouvez me donner un prix ?",
  plaquiste: "Bonjour, on voudrait une cloison pour faire une chambre de plus, et isoler le mur du fond.",
  peintre: "Bonjour, on refait le séjour. Il y a quelques fissures. Vous seriez libre quand ?",
  carreleur: "Bonjour, l’ancien carrelage de la cuisine est déposé. Vous pourriez commencer lundi ?",
  serrurier: "Bonsoir, ma porte a claqué, je suis sur le palier. Ça va me coûter combien ?",
  vitrier: "Bonjour, ma vitre est fendue de haut en bas. C’est possible avant le week-end ?",
  paysagiste: "Bonjour, j’aimerais une haie de lauriers sur 20 mètres. C’est la bonne saison ?",
  pisciniste: "Bonjour, vous pourriez remettre la piscine en route en avril ?",
  renovation: "Bonjour, on vient d’acheter un appartement de 60 m², il y a tout à refaire. Vous faites un seul devis ?",
};

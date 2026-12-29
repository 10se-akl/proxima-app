# Le design de l'application : « Le fil » (29/12/2026)

La référence visuelle de l'application connectée. Elle remplace le « carnet » et le design v3
(`docs/design-v3.md`, gardé pour l'historique). Même langage que le site (`docs/marque-site.md`).
Les fonctions et les parcours n'ont pas changé : seulement leur forme.

## L'idée

Une journée d'artisan est une conversation. Chaque écran est une pile de grands panneaux, bord à
bord, et la couleur dit à qui c'est de jouer. Gérard doit le voir à bout de bras, au soleil, sans lire.

| Panneau | Couleur | Ce qu'il veut dire | Recette |
|---|---|---|---|
| Client | gris `219 227 230` | ce que le client a dit, ou demandé | `PANNEAU_CLIENT` |
| Préparé | jaune `255 214 31` | Compyo l'a préparé, à vous d'agir | `PANNEAU_PRET` |
| Vous | vert `6 122 60`, texte blanc | c'est parti, c'est signé, c'est payé | `PANNEAU_VOUS` |
| Maintenant | noir `14 21 18`, texte blanc | l'heure qu'il est, la navigation | `PANNEAU_NUIT` |
| Note | contour noir | ce que vous avez écrit ou dicté | `PANNEAU_NOTE` |

- **Le rouge** ne sert qu'à trois choses : en retard, urgent, erreur.
- **Tous les boutons d'action sont verts** : appuyer, c'est envoyer. Un seul bouton plein par panneau.
  Sur un panneau noir, le bouton est jaune ; sur un panneau vert, il est blanc.
- Le coin pointu dit le côté : en bas à gauche pour le client et Compyo, en bas à droite pour vous.
- Aucune ombre, aucun dégradé, aucun emoji. Les panneaux tiennent par leur couleur.

## Jetons et recettes

- Les couleurs sont dans `app/globals.css`, bloc « Le fil » (`html:has([data-da="atelier"])`), en
  clair puis en sombre. Un panneau change les jetons de ce qu'il contient (`.sur-client`,
  `.sur-pret`, `.sur-vous`, `.sur-nuit`) : on écrit `text-ink` et `text-steel` partout, le
  contraste suit.
- Les formes sont dans `components/ui/recettes.ts` : panneaux, boutons, champs, étiquettes, titres.
  **Ne pas réécrire une forme à la main** : prendre la recette, ou en ajouter une.
- La mise en page est dans `components/ui/EnTetePage.tsx` (`CLASSE_PAGE`, `_LARGE`, `_ETROITE`).

## Texte

- Titres, chiffres, boutons : Gabarito. Texte : Atkinson Hyperlegible Next. Les documents imprimés
  (devis, factures) gardent Inter : leur allure ne change pas pour le client.
- 16 px au moins pour ce qui se lit, 17 à 21 px dans un panneau, jamais sous 15 px.
- L'heure, le montant et le nom du client sont ce qu'il y a de plus gros sur l'écran.
- Un panneau : un titre court avec un point (« Devis signé. »), une ligne, un bouton.

## Écran par écran

- **Aujourd'hui** : « Un client vous a écrit ? Coller son message », puis le prochain rendez-vous en
  noir, l'heure en géant. Ensuite la journée, « C'est fait ? », « À vous », « On vous doit ».
- **Projets** : une bulle par client, de la couleur de son état.
- **Fiche projet** : le client en gris, « Maintenant » de la couleur de l'étape, puis Photo, Dicter,
  Note. Tant que rien n'est chiffré, sa demande est citée en grand.
- **Devis** : la page change de couleur selon l'état (jaune à relire, gris envoyé, vert signé).
  Le document lui-même reste du papier blanc.
- **Planning** : sur téléphone, un panneau par jour, aujourd'hui en noir. Sur ordinateur, la grille :
  noir normal, jaune important, rouge urgent.
- **Argent, bilan** : un montant géant par panneau. Vert payé, jaune à encaisser, rouge en retard.
- **Paramètres** : une tuile par sujet, jaune si quelque chose manque, vert pâle si tout y est.
- **Quand ?** : une tuile par jour sur deux colonnes, le moment dessous, sans défiler.

## Terrain

Cibles de 48 px au moins (64 px pour l'action principale). Une main, le pouce : la barre du bas et
les feuilles qui montent. Le mouvement (`.arrive`) sert une fois, à l'ouverture, et disparaît avec
`prefers-reduced-motion`. Rien ne dépend de la couleur seule : chaque état est aussi écrit.

## Avant de publier

1. `npx tsc --noEmit`, les tests (`node --test`), `npm run build`.
2. Chaque écran touché à 360, 390, 768 et 1440 px, en clair et en sombre, avec des données
   inventées : pas de débordement, contraste 4,5:1. Et le même écran avec un compte vide.
3. Si l'écran est montré dans le guide ou sur le site, refaire sa capture (`public/guide/`) et la
   place des boutons entourés (`lib/guide/captures.json`).

**L'espace administrateur** (`components/admin/`, refait le 29/12) suit les mêmes règles :
`components/admin/Cadre.tsx` donne la page, la partie et le bloc. Ses graphiques ont deux teintes de
plus (`--c-graph-bleu`, `--c-graph-ambre`), réservées aux courbes : ailleurs, une couleur a un sens.

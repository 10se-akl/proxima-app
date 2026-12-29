# Le design de l'application : un style calme (30/12/2026)

La référence visuelle de l'application connectée. Elle remplace « Le fil », le « carnet » et le
design v3 (`docs/design-v3.md`, gardé pour l'historique). Les couleurs et les tailles demandées par
Axel, mot pour mot, sont en tête de `docs/marque-site.md` : elles valent pour l'application aussi.
Les fonctions et les parcours n'ont pas changé, seulement leur forme.

## L'idée

Un bon logiciel, pas une affiche. Un fond clair, des cartes blanches, une information par ligne et
un geste principal par écran. Gérard doit trouver le bouton sans chercher.

## Ce que veut dire une couleur

| Couleur | Ce qu'elle veut dire | Jamais |
|---|---|---|
| Bleu | on peut appuyer, ou c'est l'onglet ouvert | pour décorer |
| Vert | validé, signé, payé, encaissé | « en cours » |
| Ambre | à faire, en retard, urgent, une erreur | « nouveau » |
| Encre et gris | tout le reste | |

- **Pas de rouge.** Une erreur est en ambre, et la phrase dit quoi faire.
- Un état est un mot avec un point (`ETIQUETTE`), jamais un fond de couleur.
- Un seul bouton bleu plein par carte. Les autres : `BOUTON_CONTOUR`, ou un texte bleu.

## Jetons et recettes

- Les couleurs sont dans `app/globals.css` (`:root`, puis `.dark`, bleu nuit). Le mode sombre ne
  change que ces valeurs ; l'application suit le réglage du téléphone.
- Les formes sont dans `components/ui/recettes.ts` : cartes, lignes, boutons, champs, étiquettes,
  titres, montants. **Ne pas réécrire une forme à la main** : prendre la recette, ou en ajouter une.
- La mise en page est dans `components/ui/EnTetePage.tsx`.

## Tailles

Titre d'écran 34 px au téléphone. Titre de section et montant 26 px au plus. Titre de carte 20 px.
Texte 16-17 px, jamais sous 14 px. Inter partout, graisse 600.

## Écran par écran

- **Aujourd'hui** : « Un client vous a écrit ? », puis « Maintenant ». Dessous : la journée, « C'est
  fait ? », « À vous », « On vous doit ». À partir de cinq lignes, on en voit trois, puis « Voir les 5 ».
- **Projets** : une ligne par client, la même partout, avec « Appeler ».
- **Fiche projet** : le client et ses trois boutons, « Maintenant », puis Photo, Dicter, Note, et le
  Carnet en lignes datées.
- **Devis** : l'état et le montant en tête, le document sur du papier blanc dans les deux thèmes.
- **Planning** : une carte par jour au téléphone, la grille de la semaine sur ordinateur.
- **Argent, bilan** : un montant par carte. Vert encaissé, ambre en retard.
- **Paramètres** : une ligne par sujet, qui dit « Complet » ou « 1 à compléter ».
- **Administration** (`components/admin/Cadre.tsx`) : les mêmes règles ; graphiques en bleu, encre et
  gris, avec le vert pour ce qui est encaissé.

## Terrain

Cibles de 48 px au moins au téléphone. Une main, le pouce : la barre du bas et les feuilles qui
montent. Rien ne bouge avec `prefers-reduced-motion`. Rien ne dépend de la couleur seule.

## Avant de publier

1. `npx tsc --noEmit`, les tests (`node --test`), `npm run build`.
2. Chaque écran touché à 360, 390, 768 et 1440 px, en clair et en sombre, avec des données
   inventées : pas de débordement, contraste 4,5:1. Et le même écran avec un compte vide.
3. Si l'écran est montré dans le guide ou sur le site, refaire sa capture (`public/guide/`) et la
   place des boutons entourés (`lib/guide/captures.json`).

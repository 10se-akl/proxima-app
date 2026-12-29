# Identité visuelle Compyo

Version 3 (30/12/2026) — le même symbole, en une seule couleur.

## Le symbole

Un arc ouvert et un petit cœur, de la même encre (le cœur à 70 %), qui vient se loger dans son ouverture. Ensemble, ils se lisent comme un C. Séparément, ils racontent l'idée du produit : deux éléments — l'artisan et Compyo — qui travaillent ensemble, jamais l'un à la place de l'autre.

Volontairement écarté : marteau, clé à molette, maison, casque de chantier, robot, cerveau IA. Le symbole doit pouvoir représenter n'importe quel indépendant — artisan du bâtiment aujourd'hui, potentiellement un autre métier demain — sans jamais paraître réservé au BTP.

Source de vérité dans le code : `components/marketing/CompyoMark.tsx` (composant React, réutilisé partout dans l'app). Fichiers exportés pour un usage hors-code dans `public/brand/`.

## Fichiers disponibles (`public/brand/`)

| Fichier | Usage |
|---|---|
| `icone.svg` | Symbole seul, encre, fond clair |
| `icone-monochrome.svg` | Symbole seul, anthracite uni |
| `icone-blanc.svg` | Symbole seul, pour fond sombre |
| `icone-noir.svg` | Symbole seul, noir pur (impression 1 couleur) |
| `logo-horizontal.svg` | Symbole + "Compyo" côte à côte — en-têtes, signatures email |
| `logo-vertical.svg` | Symbole au-dessus de "Compyo" — écrans de démarrage, réseaux sociaux |
| `logo-blanc.svg` | Version horizontale complète, blanche, pour fond sombre |
| `logo-noir.svg` | Version horizontale complète, noire, impression 1 couleur |
| `logo-monochrome.svg` | Version horizontale complète, anthracite uni |

Le favicon (`app/icon.tsx`), les icônes (`public/icons/`), les écrans de démarrage (`public/splash/`) et l'image de partage (`app/opengraph-image.png`) reprennent la même construction. Au 30/12/2026, ils sont à l'encre sur blanc.

## Couleurs et police (30/12/2026)

Le terracotta, le blanc cassé et Manrope ne servent plus. Les couleurs et les tailles, demandées par
Axel, sont en tête de `docs/marque-site.md` :

| Nom | Hex | Usage |
|---|---|---|
| Encre | `#14213D` | Le symbole, le mot « Compyo », le texte |
| Bleu | `#1D4ED8` | La seule couleur d'action |
| Fond, cartes, bordures | `#F7F8FA`, `#FFFFFF`, `#E5E7EB` | Tout le reste |
| Vert, ambre | `#15803D`, `#B45309` | Validé ou payé ; à faire ou en retard. Jamais dans la marque |

Dans le code, ce sont des jetons Tailwind (`app/globals.css`, `tailwind.config.ts`) : ne pas écrire
un code hexadécimal dans un composant. La police est **Inter**, seule. « Compyo » s'écrit en 600.

## Règles d'utilisation

1. **Zone de respiration minimale** : laisser autour du symbole un espace au moins égal à la moitié de sa largeur, de tous les côtés. Ne jamais l'accoler à un bord ou à un autre élément.
2. **Taille minimale** : le symbole seul reste identifiable à partir de 20-24 px (favicon, icône d'app). En dessous, utiliser uniquement le symbole, jamais la version avec texte.
3. **Couleurs** : sur fond clair, utiliser la version à l'encre. Sur fond sombre ou photo, utiliser la version blanche. La version noire est réservée à l'impression en une seule couleur (facture, tampon).
4. **Ne jamais** : changer les proportions du symbole indépendamment (étirer, aplatir), le faire pivoter, ajouter une ombre portée, un dégradé, un contour, ou recolorer l'arc et la forme pleine dans des couleurs hors palette.
5. **Le mot "Compyo"** s'écrit toujours avec un C majuscule et le reste en minuscules — jamais "COMPYO" en capitales, jamais "compyo" tout en minuscules dans un contexte de marque (titres, logo). Les minuscules restent acceptables dans une URL ou une adresse email.

## Pourquoi ce choix

Le style se rapproche volontairement de ce que font Linear, Stripe, Notion, Raycast ou Vercel pour leur propre marque : un symbole géométrique très simple, sans dégradé complexe, sans détail superflu, qui reste net à n'importe quelle taille et ne se démodera pas dans deux ans. C'est un choix qui doit vieillir bien, pas un choix qui doit impressionner une seule fois.

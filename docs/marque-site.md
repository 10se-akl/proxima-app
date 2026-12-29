# La fiche de marque du site Compyo : un style calme

Réécrite le 30/12/2026. Elle remplace « Le fil » et ses panneaux de couleur, qu'Axel a refusés le
29/12. **À lire avant toute retouche du site.** L'application suit les mêmes règles :
`docs/design-app.md`.

## La demande d'Axel, mot pour mot

> Je veux un style calme, propre et professionnel, comme un bon logiciel, pas une affiche.

**Couleurs (site et application) :**
- fond `#F7F8FA`, cartes `#FFFFFF`, bordures `#E5E7EB`
- texte `#14213D`, texte secondaire `#4B5563`
- une seule couleur d'action : bleu `#1D4ED8`
- vert `#15803D` seulement pour « validé / payé », ambre `#B45309` seulement pour « à faire / en retard »
- pas d'autre couleur, pas de grands aplats vifs, pas de dégradés

**Tailles :**
- texte : 16-17 px, jamais sous 14 px
- titre principal : 34 px sur téléphone, 52 px au plus sur ordinateur
- titres de section : 26 px sur téléphone, 36 px au plus sur ordinateur
- graisse 600-700, pas d'extra-gras, pas de titres en majuscules

**Aérer :** plus d'espace entre les blocs, moins d'éléments par écran, des ombres très légères.

**La promesse, la même partout :** « Le client écrit. Compyo prépare. Vous envoyez. »
Elle est écrite une seule fois dans le code (`PROMESSE`, `lib/site.ts`). Pas d'autre signature.

## Pour qui

Gérard, plaquiste, 57 ans, seul, Android d'entrée de gamme, en plein soleil, interrompu toutes
les dix minutes. Il ne lit pas : il regarde, il appuie, il repart. Souvent, c'est sa conjointe
qui choisit le logiciel. Et aussi Karim (plombier, 2 salariés, urgences) et Lucas (peintre,
29 ans, iPhone).

**L'effet voulu : net, du métier, franc.** Chaque phrase est vraie, les exemples inventés sont dits
inventés, ce qui n'existe pas encore est rangé à part (`/beta`).

**L'action unique : « Essayer gratuitement »** (`/demander-acces`). Dans l'en-tête, sur le premier
écran, à la fin de la page. Rien ne lui fait concurrence.

**Le test des cinq secondes :** on cache l'écran, la personne doit dire « c'est pour les artisans,
ça prépare les réponses, les devis et les factures ».

## La mise en page

- Une colonne claire, des sections séparées par un filet et de l'air, un titre par section.
- Une carte est blanche, avec un filet et une ombre à peine visible. Pas de carte dans une carte.
- Un seul bouton bleu plein par écran. Les autres sont blancs, avec un filet et un texte bleu.
- Le vert et l'ambre sont des mots ou des points, jamais un fond. Un état est toujours aussi écrit.
- Site clair par défaut ; le mode sombre (bleu nuit) se choisit dans le menu.

## Police

Inter, seule, servie par le site. 600 pour les titres et les boutons, 400 pour le texte. Typographie
française : passer les textes venus d'une liste par `fr()` (apostrophe courbe, espaces insécables).

## Images

De **vraies captures de l'application** (`public/guide/`, `public/site/`), à refaire à chaque
changement de design. Un devis se montre en vrai texte (`DevisExemple.tsx`), pas en capture. **Le
texte à côté d'une capture dit ce qu'elle montre.** Jamais d'illustration au trait, d'emoji en guise
d'icône, ni d'image générée payante sans l'accord d'Axel. L'icône de l'application, les écrans de
démarrage et l'image de partage sont à l'encre `#14213D` sur blanc.

## Mouvement

Presque rien : le survol d'un bouton, l'ouverture d'une question. Rien n'arrive en glissant.

## Texte

Phrases courtes, au présent. Un chiffre vaut mieux qu'un adjectif. Les titres sont les questions
que se pose l'artisan (« Ça va faire mon métier à ma place ? »), et la réponse vient tout de suite.

**Ce qui est vrai, vérifié dans le code le 28/12/2026 :**

- Le devis part de la demande et des notes. **Jamais des photos** : elles sont rangées, pas lues.
- Les prix sont les tarifs de l'artisan, ou un tarif de référence qu'il ajuste.
- La météo est celle de la ville de l'entreprise, pas du chantier.
- Le rappel d'entretien ne sonne qu'une fois, dans 3, 6 ou 12 mois.
- Les relances sont prêtes à 5 et 10 jours. Compyo n'envoie jamais rien seul au client.
- L'espace de l'artisan a besoin de réseau.
- Compyo n'est pas une plateforme agréée de facturation électronique, ni une comptabilité.
- Le partage direct marche sur Android ; sur iPhone, on copie le message ou une capture.
  Compyo ne lit pas les SMS tout seul : le dire, c'est la première crainte.
- À plusieurs : chacun son accès, et tout le monde voit tout (devis, prix, factures).
- On repart avec ses devis et factures en PDF, un par un, et la liste des factures en fichier pour
  tableur. Pas d'export complet.
- Compyo n'est pas encore une société : ne pas écrire « développeur indépendant ».

## Interdits

- Un avis, un chiffre d'utilisateurs ou un logo de client qui n'existe pas.
- « Solution innovante », « révolutionnaire », « boostez », « IA » en titre.
- Les phrases qu'on ne peut pas tenir (« plus rien à faire », « réponse sous 24 h »).
- Une couleur hors de la liste (pas de rouge non plus), un dégradé, un halo, un grand aplat vif.
- Un titre plus gros que les tailles ci-dessus, un titre en majuscules, un texte long centré.
- Un deuxième bouton plein à côté du premier.

## Comment c'est construit

Tout est dans `components/marketing/site/` ; les couleurs sont dans `app/globals.css`, les mêmes que
celles de l'application.

- `Accueil.tsx` : l'accueil. `Page.tsx` : la page, sa tête, ses sections, ses questions, l'appel final.
- `site.css` : les formes et les tailles (classes `k-`).
- `Entete.tsx`, `Pied.tsx`, `CadreCompte.tsx` (connexion, inscription, mot de passe).
- `Lien.tsx` : **toujours ce lien-là sur le site**, pas `next/link`, qui télécharge d'avance
  toutes les pages visées et faisait tomber la note de vitesse.
- Une nouvelle page publique passe par `metaPage()` et s'ajoute à `app/sitemap.ts`.
- Une question donnée à Google (données structurées) doit être visible sur la page, mot pour mot.

## Avant de publier

1. `npx tsc --noEmit`, les tests, `npm run build`.
2. Les pages touchées à 360, 390, 768 et 1440 px, en clair et en sombre : aucun débordement, cibles
   de 48 px de haut, contraste de 4,5:1, aucune couleur ni taille hors de la liste.
3. Lighthouse mobile : 95 ou plus.

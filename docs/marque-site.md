# La fiche de marque du site Compyo : « Le fil »

Écrite le 14/11/2026, **réécrite le 28/12/2026** : Axel a choisi la direction « Le fil » parmi trois.
Elle remplace le « carnet de chantier » sur tout le site public. **À lire avant toute retouche du
site.** Pour l'application, la référence reste `docs/langage-interface.md` : elle garde le carnet
jusqu'à sa propre refonte.

## L'idée

Le site est une conversation. Un artisan lit des messages toute la journée : il sait déjà
comment ça marche. On comprend qui écrit, qui prépare et qui envoie rien qu'avec les couleurs.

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

## Une forme : la bulle. Un sens par couleur

| Bulle | Couleur | Ce qu'elle veut dire | Côté |
|---|---|---|---|
| `client` | gris `#E6EAED` | le client écrit, ou le visiteur pose sa question | gauche |
| `compyo` | jaune `#FFDC3E` | Compyo l'a préparé, ce n'est pas parti | gauche |
| `vous` | vert `#0B7A3E`, texte blanc | vous l'envoyez, ou le site répond | droite |
| `note` | contour noir | ce que l'artisan dicte | droite |

- **Le vert est aussi la couleur du bouton** : appuyer, c'est envoyer. Jamais de vert pour décorer.
- Le jaune ne sert qu'à ce que Compyo prépare. Le rouge (`--c-signal`) ne sert qu'aux erreurs.
- Les textes longs ne vont pas dans une bulle : la question en bulle grise, la réponse en texte
  sur blanc (`Longue`). Sinon tout crie et plus rien ne se lit.
- Fond blanc : c'est ce qui se lit le mieux au soleil. Le mode sombre existe, il ne s'impose pas.

## Polices

- Titres, chiffres, boutons : **Gabarito**.
- Texte : **Atkinson Hyperlegible Next**, 18 px au minimum pour ce qui se lit, 16 px pour les
  mentions. Ses chiffres sont remplacés par ceux de Gabarito (Axel n'aime pas le zéro barré).
- Deux fichiers servis par le site (`public/fonts/site/`), demandés dès le début : rien ne saute.
- Typographie française : passer les textes venus d'une liste par `fr()` (apostrophe courbe,
  espaces insécables). Dans un titre de page, `|` coupe la ligne sur ordinateur.

## Images

De **vraies captures de l'application** (`public/guide/`), à refaire à chaque changement de design
de l'application. Un devis se montre en vrai texte
(`DevisExemple.tsx` : quantité, prix unitaire, HT, TVA, TTC), pas en capture. **Le texte à côté d'une
capture doit dire ce qu'elle montre** : « Jeudi est libre » a été en place au-dessus d'un jeudi
occupé, et les deux relecteurs l'ont vu. Jamais de téléphone dessiné, d'illustration au trait, d'emoji en guise d'icône,
ni d'image générée payante sans l'accord d'Axel.

## Mouvement

Un seul : une bulle encore sous l'écran arrive quand on descend (0,28 s, une fois,
`Arrivees.tsx`). Le titre ne bouge jamais : il doit être là tout de suite. Rien ne bouge avec
`prefers-reduced-motion`, et rien n'est caché sans JavaScript ni à l'impression.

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
- Une quatrième couleur, un dégradé, un halo, du verre dépoli, un texte long centré.
- Un deuxième bouton plein à côté du premier.
- Changer tout d'un coup : une couche à la fois, un commit par couche.

## Comment c'est construit

Tout est dans `components/marketing/fil/` ; les couleurs sont dans `app/globals.css`, bloc
« Le site public » (`html.site-fil`).

- `Fil.tsx` : `PageFil` (la page entière), `TitrePage`, `Fil`, `Moment`, `Bulle`, `Ecran`,
  `Questions`, `Longue`, `Prose`, `Appel` (la fin de page).
- `CadreCompte.tsx` : connexion, inscription, mot de passe.
- `Lien.tsx` : **toujours ce lien-là sur le site**, pas `next/link`, qui télécharge d'avance
  toutes les pages visées et faisait tomber la note de vitesse de 96 à 90.
- Une nouvelle page publique passe par `metaPage()` et s'ajoute à `app/sitemap.ts`.
- Une question donnée à Google (données structurées) doit être visible sur la page, mot pour mot.

## Avant de publier

1. `npx tsc --noEmit`, les tests, `npm run build`.
2. Les pages touchées à 360, 390, 768 et 1440 px, en clair et en sombre : aucun débordement,
   cibles de 48 px de haut, contraste de 4,5:1.
3. Lighthouse mobile : 95 ou plus. Au 28/12/2026 : accueil 96, fonctionnalités 96, plombier 97,
   inscription 96, comparatif 96, questions 97.
4. La grille, sans complaisance (fort, moyen, absent) : un point de vue ; la typographie ; la
   couleur (un sens chacune) ; la hiérarchie ; les images vraies ; le texte court et vrai ; le
   mouvement ; le téléphone pensé à 360 px.

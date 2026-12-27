# Direction artistique

## Brief

Retour de Julien après la v4 : plus de visuel « iPhone Air ». Il veut un site **propre, sobre, animé,
qui ressemble aux vrais portfolios de développeurs professionnels**. Ce brief prime sur toute
préférence de style antérieure. L'historique des versions et de ce qui a été tenté est dans `PLAN.md`.

Références observées le 24/10/2026 : Emil Kowalski (emilkowal.ski), Jakub Krehel (jakub.kr), Paco
Coursey (paco.me), Brittany Chiang (brittanychiang.com), Lee Robinson (leerob.com). Mouvement : skills
d'Emil Kowalski (`emil-design-eng`, `animate`, `animation-performance`), installés dans
`~/.agents/skills/`.

## Accueil : le bureau en 3D (v6)

L’accueil s’ouvre sur mon bureau dessiné en three.js, choisi par Julien parmi les maquettes de décembre
2026. Chaque objet porte une étiquette et ouvre une fiche : enveloppe (Tima), manga (ManGuessr,
trad-manga), figurine (Dokkan Boss, personnage inventé : rien du jeu), clavier (PianoLearn), téléphone (JobRadar), carnet (ce portfolio), écran (L’Atelier),
Raspberry Pi (serveurs, dashboard, petits outils). Sous le bureau : présentation, parcours, hébergement,
recommandation et contact ; les sections Projets et Petits outils ont été retirées, car elles doublaient les objets.

- **Large** : scène sur toute la hauteur sous la barre, fiche à droite par-dessus la scène, l’objet
  zoomé décalé à gauche.
- **Étroit** (sous 900 px ou en portrait) : la scène ne prend que le haut de l’écran (`min(62svh,
  110vw)`), cadrée en plongée pour que le bureau la remplisse. La fiche s’ouvre dans le flux, juste
  sous la scène, et le nom s’efface pendant le zoom.
- **Couleurs du bureau** : vert `--bureau` (#205A4B) pour les points des étiquettes, le type de projet
  et le lien d’étude de cas ; voiles clairs le jour, sombres la nuit (`html[data-light]`).
- **Affiche** : `public/images/bureau*.webp`, rendue depuis la scène elle-même. La scène reproduit
  le cadrage `object-fit: cover` de l’affiche à tous les formats, pour que le passage de l’une à
  l’autre ne se voie pas. Les étiquettes suivent l’affiche par `desk-anchors.css`, puis la scène.

## Principes

- **Une colonne centrée, alignée à gauche** (`--page`, 52rem). Toutes les sections partagent le même
  bord gauche ; le texte courant ne dépasse pas `--mesure` (40rem).
- **Texte gris, l'essentiel en noir.** Le gris (`--texte-doux`) porte le secondaire ; les faits qui
  comptent passent en noir, comme dans l'intro de l'accueil.
- **Sections courtes** : un titre de 22 px, une ligne grise qui dit à quoi sert la section, le contenu.
- **Les projets sont sur le bureau**, plus en cartes sous lui (retiré le 10/12/2026 : doublon avec les
  objets). Chaque fiche : type, titre, une phrase, captures, détail, points concrets, technologies.
- **Captures des fiches** : vrais écrans de mes services (`public/images/bureau/`), agrandissables, avec
  des miniatures quand il y en a plusieurs. Données privées floutées (noms d'entreprises dans JobRadar).
  Aucune capture de Tima. Pour les refaire : Playwright sur le réseau local, puis WebP qualité 80.
- **Les applis dans leur appareil** : navigateur pour un site, téléphone pour une appli mobile. Les
  projets sans capture montrable (Tima, JobRadar, Dokkan Boss, ce portfolio) ont un schéma SVG.
- **Fond du haut de page** : trame de points sur trois halos flous (bleu d'accent, vert du voyant,
  violet), qui s'efface avant les projets (`body::before` dans `layout.css`). Sur l'accueil, le bureau la recouvre. Choisi par Julien parmi
  quatre maquettes (points seuls, halo seul, courbes de niveau, points sur halo).
- **Cartes blanches** posées sur le fond cassé, avec un filet d'un pixel plutôt qu'une ombre. Seuls les
  appareils ont une vraie ombre portée.

## Couleurs

Thème clair uniquement, monochrome, une seule couleur d'accent.

| Jeton | Valeur | Rôle |
|---|---|---|
| `--fond` | `#FCFCFB` | fond de page, blanc cassé |
| `--surface` | `#FFFFFF` | cartes, champs |
| `--gris` | `#F3F3F1` | étiquettes, blocs de code |
| `--gris-fonce` | `#EBEBE8` | bas du dégradé des tuiles, avatar |
| `--trait` | `#E6E6E3` | filets, contours des cartes |
| `--texte` | `#1A1A19` | texte, titres, bouton principal |
| `--texte-doux` | `#5F5F5A` | texte secondaire (6,3:1 sur le fond, 4,7:1 au cœur des halos) |
| `--accent` | `#2B5FD9` | schémas, focus, badge de l'admin |
| `--vert` | `#1F9D55` | voyant « disponible » et « en direct » |

## Typographie

Une seule famille : **Onest** (variable, auto-hébergée). Texte courant en 16 px, interligne 1,6.
Titres en demi-gras (600), approche serrée (`-0.02em` à `-0.04em`). Nom en 44 px au plus, posé sur le bureau.

## Composants

- Boutons (`.button`) : plein et sombre pour l'action principale, contour discret (`.button-quiet`)
  pour la secondaire. Rayon de 10 px.
- Barre de navigation translucide de 60 px, monogramme « JL », liens en pastille grise au survol.
- Pastille de disponibilité avec voyant vert en haut de l'accueil.
- Les liens au milieu d'une phrase sont soulignés d'un trait gris (accessibilité) ; les liens de
  navigation et les liens fléchés (`.lien`) non.

## Mouvement

Tout est dans `frontend/src/styles/motion.css`, avec ses règles en tête de fichier.

| Où | Quoi | Pourquoi |
|---|---|---|
| Haut de chaque page (`.enter`) | Cascade de 70 ms : fondu, montée de 10 px, flou de 4 px, 700 ms | Vu une fois par page : le budget « plaisir » |
| Sections (`data-reveal`) | Apparition au défilement, une seule fois, 800 ms | Rythme de lecture ; armé par `useReveal`, sans JS tout est visible |
| Boutons, liens du menu | `scale(0.97)` à l'appui, 160 ms | Retour immédiat au toucher |
| Cartes de projet | L'appareil monte de 6 px, la flèche avance de 3 px (souris uniquement) | Indique que la carte entière est cliquable |
| ~~Appareils des cartes de l'accueil~~ (retiré avec les cartes, v6) | Partent inclinés de quelques degrés (10°, 6° sur mobile) et se redressent quand la carte entre à l'écran, liés au défilement, CSS seul. À plat sans prise en charge ou en mouvement réduit | Donner du relief aux vraies applis sans script |
| Frise du parcours (Formation) | Le rail se trace, les points s'allument et la jauge sous le titre collant « Formation » se remplit au défilement ; `timeline-scope` relie la frise à son titre. CSS seul, frise statique et complète sans prise en charge ou en mouvement réduit | Donner du relief au parcours sans script |
| Voyants | Onde verte continue, linéaire | État « en direct » |
| Mesures du Pi | Fondu flouté quand une valeur arrive ou change | Évite que le chiffre saute |
| Bureau 3D | La scène remplace l’affiche en fondu (500 ms) ; la caméra vole vers l’objet (760 ms, `--ease-in-out`) ; la fiche glisse de 18 px (320 ms) ou monte de 10 px en étroit. Mouvement réduit : caméra immédiate, fiche en fondu | Raconter le geste « je m’approche de l’objet » |
| Envoi du formulaire | La confirmation apparaît en `scale(0.96)` → 1 | Moment rare |

Courbes : `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` pour tout ce qui entre. Jamais `ease-in`, jamais
`scale(0)`, seulement `transform`, `rotate`, `opacity` et `filter`. Avec `prefers-reduced-motion`, il ne
reste que des fondus : aucun déplacement, pas d'onde.

## États

| État | Où | Ce qu'on affiche |
|---|---|---|
| Envoi en cours | Contact | Bouton désactivé, « Envoi en cours… » |
| Erreur de saisie | Contact | Message sous chaque champ fautif, focus sur le premier |
| Succès | Contact | Confirmation qui remplace le formulaire, focus dessus |
| Trop de requêtes | Contact, admin | « Trop d’envois depuis votre connexion. Réessayez dans une minute. » |
| Mesures du Pi indisponibles | Accueil | « … » à la place des chiffres, « Hors ligne » à la place du voyant |
| Permission | Admin | Formulaire de connexion, « Identifiant ou mot de passe incorrect. » |
| Vide | Admin | « Aucun message pour l’instant. » |

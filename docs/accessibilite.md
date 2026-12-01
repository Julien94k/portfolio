# Accessibilité

## Ce que la CI vérifie

`frontend/e2e/a11y.spec.ts` passe axe-core (règles WCAG 2.0, 2.1 et 2.2, niveaux A et AA) sur chaque
page pré-générée, à 1280 px et à 390 px de large, en mouvement réduit. Toute violation fait échouer la
CI : elle se corrige à la source, sans désactiver de règle.

```bash
cd frontend && npm run build && npm run test:a11y
```

Hors de sa portée :

- le contraste du texte posé sur les halos du haut de page, que le test masque pour qu'axe puisse
  mesurer le contraste sur le fond (valeur de référence dans [`design.md`](design.md)) ;
- le contraste de ce qu'axe ne sait pas mesurer : flèches, textes des schémas et des visuels superposés ;
- les états qui demandent une action ou l'API : erreurs et confirmation du formulaire, messages de
  l'administration ;
- tout ce qui suit.

## Contrôles manuels

À refaire après un changement d'interface, sur `npm run build && npm run preview`. En local, les pages
autres que l'accueil s'ouvrent avec une barre finale (`/parcours/`).

| Contrôle | Comment | Attendu |
|---|---|---|
| Parcours au clavier | Sur chaque page, `Tab` puis `Maj+Tab` de bout en bout ; `Entrée` sur un lien du menu | Tout ce qui se clique est atteint, dans l'ordre de lecture, sans piège ; après un changement de page, le focus repart du contenu |
| Focus visible | Pendant ce parcours, suivre le contour à l'écran, aussi en bas de fenêtre et sous la barre du haut | L'élément actif se voit toujours |
| Lien d'évitement | Recharger, un `Tab`, `Entrée`, puis `Tab` | « Aller au contenu » apparaît ; le focus suivant est dans le contenu |
| Mouvement réduit | Activer « Réduire les animations » dans le système (ou l'émuler dans les outils de développement), recharger, faire défiler l'accueil | Des fondus seulement : aucun déplacement, appareils à plat, frise statique et rail entier, voyants sans onde |
| Zoom 200 % | Zoom du navigateur à 200 % sur une fenêtre de 1280 px, puis 400 % | Rien de coupé ni de superposé, pas de défilement horizontal de la page |
| Formulaire au lecteur d'écran | VoiceOver ou NVDA : envoyer le formulaire vide, puis un message valide (API lancée) | Chaque champ annonce son nom et son erreur ; la confirmation est lue |

## Dernier passage

Le 1er décembre 2026, dans Chromium piloté par script, sur le site pré-généré.

| Contrôle | Résultat |
|---|---|
| Parcours au clavier | Conforme après correction : le bouton d'envoi du contact perdait le focus pendant l'envoi |
| Focus visible | Conforme après correction : sur l'accueil, un lien pouvait recevoir le focus avant d'être apparu |
| Lien d'évitement | Conforme |
| Mouvement réduit | Conforme |
| Zoom 200 % | Conforme, vérifié par la largeur de fenêtre équivalente (640 px, puis 320 px) |
| Formulaire au lecteur d'écran | **À faire** avec un vrai lecteur d'écran. Noms, erreurs, focus et rôle de la confirmation vérifiés dans l'arbre d'accessibilité, API simulée |

Écarts restants :

- accueil : la zone des mesures du Pi est annoncée en direct (`aria-live`), un lecteur d'écran peut donc
  lire les valeurs qui changent chaque minute ;
- administration : « Marquer comme lu » et « Supprimer » ne gardent pas le focus après l'action.

# Performances

## Ce que la CI vérifie

Après le build, [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) mesure `/`, `/parcours/`
et `/projets/manguessr/` (la page projet qui porte l'image la plus lourde), en profil mobile, trois fois
chacune. La configuration est dans [`frontend/lighthouserc.json`](../frontend/lighthouserc.json).

| Mesure (médiane des trois passages) | Seuil |
|---|---|
| Performance | 90 au minimum |
| Accessibilité | 95 au minimum |
| Bonnes pratiques | 95 au minimum |
| SEO | 95 au minimum |
| Décalage de mise en page (CLS) | 0,1 au maximum |

Un seuil non tenu fait échouer le job du front.

- **Performance à 90** : ce score varie avec la charge de la machine qui mesure. La marge et la médiane
  évitent les faux échecs.
- **95 ailleurs** : ces scores dépendent peu de la machine.
- **CLS à 0,1** : limite haute de la note « bon » des Core Web Vitals.

## Lancer en local

Chrome ou Chromium doit être installé ; `CHROME_PATH` désigne le binaire s'il n'est pas trouvé.

```bash
cd frontend && npm run build && npm run test:lighthouse
```

Les rapports HTML sont dans `frontend/.lighthouseci/rapports/`. Sur GitHub, ils sont dans l'artefact
`rapport-lighthouse` de chaque exécution du workflow.

## Ce que la mesure ne couvre pas

- Le serveur est celui de Lighthouse CI, pas nginx : en-têtes de cache, CSP et Cloudflare ne sont pas
  mesurés.
- L'API n'est pas lancée : les appels à `/api/` sont bloqués et l'accueil affiche « Hors ligne ». Sans
  ce blocage, l'erreur réseau en console ferait baisser le score des bonnes pratiques (96 au lieu de
  100 sur l'accueil).
- Les adresses gardent leur barre finale : sans elle, ce serveur répond par une redirection.
- Le score de performance ne remplace pas une mesure sur le site en ligne.

## Poids du bundle

Tailles affichées par `vite build` (en ko, compressé en gzip entre parenthèses), le 1er décembre 2026,
avant et après le chargement de l'administration à la demande.

| Fichier | Avant | Après |
|---|---|---|
| JavaScript commun à toutes les pages | 316,44 (98,62) | 313,93 (98,36) |
| JavaScript de `/admin`, téléchargé sur cette page seulement | compris ci-dessus | 4,59 (1,68) |
| CSS | 25,46 (7,19) | 25,46 (7,19) |
| Police Onest latine, préchargée | 33,76 | 33,76 |

Le gain pour un visiteur est faible : 2,51 ko de JavaScript, 0,26 ko une fois compressé. L'essentiel du
poids est dans le fichier commun.

- **Pages publiques** : elles restent en import statique, pour que React reprenne la page pré-générée
  sans attendre un second fichier.
- **Relief des appareils** : en CSS seul, sans bibliothèque 3D à différer.
- **Bureau 3D de l’accueil** : three.js et la scène forment un fichier à part (`engine-*.js`, environ
  596 ko, 155 ko en gzip). Il n’est demandé qu’au premier mouvement de souris, défilement, toucher ou
  appui de touche, et `e2e/desk.spec.ts` le vérifie. Avant, l’accueil montre une affiche WebP (83 ko en
  large, 33 ko en étroit) : c’est elle que mesure Lighthouse, qui n’interagit pas avec la page. La
  scène elle-même ne dessine qu’à la demande (changement de vue, d’heure ou de taille), sans boucle au
  repos.
- **Polices** : un fichier par alphabet, et le navigateur ne télécharge que ceux dont la
  page a besoin.

## Premier relevé

Le 1er décembre 2026, en local sur le Raspberry Pi 5, Lighthouse 13.6.0, Chromium 153 sans interface,
profil mobile simulé, médiane de trois passages.

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| `/` | 100 | 100 | 100 | 100 | 0,8 s | 0 |
| `/parcours/` | 100 | 100 | 100 | 100 | 0,8 s | 0 |
| `/projets/manguessr/` | 99 | 100 | 100 | 100 | 2,0 s | 0 |

Pistes, si un relevé se dégrade : Lighthouse signale du JavaScript inutilisé au chargement dans le
fichier commun (environ 44 ko transférés sur l'accueil, 59 ko sur les deux autres pages), et le plus
grand élément de la page ManGuessr arrive plus tard que sur les autres.

## Relevé après le bureau 3D

Le 10 décembre 2026, en local sur le Raspberry Pi 5, Chromium 159 sans interface, médiane de trois
passages. Le JavaScript commun passe de 317,59 ko (99,58) à 331 ko environ (103,6) : le composant du
bureau et ses fiches ; three.js reste dans son propre fichier.

| Page | Profil | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS |
|---|---|---|---|---|---|---|---|
| `/` | mobile | 97 | 100 | 100 | 100 | 2,4 s | 0 |
| `/` | bureau | 100 | 100 | 100 | 100 | 0,6 s | 0 |
| `/parcours/` | mobile | 100 | 100 | 100 | 100 | 0,8 s | 0 |
| `/projets/manguessr/` | mobile | 99 | 100 | 100 | 100 | 2,1 s | 0 |

Sur mobile, le plus grand élément de l’accueil est désormais l’affiche du bureau, d’où le LCP à 2,4 s
en 4G simulée.

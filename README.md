# Portfolio de Julien Lim

Le code de **https://julienhome.com** : mon portfolio de développeur full-stack Java et React.

Le contenu du site est dans le code du front et chaque page est pré-générée en HTML au build : le site
s'affiche immédiatement, se référence bien et reste en ligne même si l'API est arrêtée. L'API Spring
Boot ne sert que ce qui a besoin d'un serveur : le formulaire de contact, la lecture des messages, et
quelques mesures du Raspberry Pi affichées en direct sur l'accueil (`GET /api/status`).

```
visiteur ──► Cloudflare (HTTPS) ──► tunnel ──► nginx (pages HTML pré-générées + /api)
                                                 └──► API Spring Boot ──► PostgreSQL
                                                      (contact, admin)
```

## Stack

- **API** : Java 25, Spring Boot 3.5, Spring Security, Spring Data JPA / Hibernate, PostgreSQL 16,
  Flyway, Bean Validation.
- **Front** : React 19, TypeScript, TanStack Query, Vite, rendu statique au build. Accueil en 3D avec
  three.js, chargé à la demande. Polices auto-hébergées, aucune ressource tierce.
- **Tests** : JUnit 5, Mockito, MockMvc, Testcontainers (vrai PostgreSQL), JaCoCo ; Playwright et
  axe-core pour l'accessibilité, Lighthouse CI pour les performances.
- **Exploitation** : Docker Compose sur un Raspberry Pi 5, nginx, tunnel Cloudflare, GitHub Actions.

## Sécurité

- Spring Security refuse tout ce qui n'est pas explicitement autorisé. L'administration s'authentifie
  en HTTP Basic à chaque requête (mot de passe haché BCrypt), sans session ni cookie : pas de CSRF possible.
- Formulaire de contact : validation stricte, liste de champs fermée, champ piège, délai minimal de
  saisie, limite de débit par visiteur dans nginx et plafond quotidien global. Messages purgés après un an.
- nginx : CSP stricte sans script ni style en ligne, HSTS, `X-Frame-Options`, `nosniff`,
  `Referrer-Policy`, `Permissions-Policy`. Limites de débit basées sur `CF-Connecting-IP`.
- Conteneurs sans root, système de fichiers en lecture seule, capacités retirées. Ni l'API ni la base
  n'ont de port publié ; nginx n'écoute que sur la boucle locale.

## Lancer le projet

Prérequis : Docker et Docker Compose.

```bash
cp .env.sample .env
openssl rand -hex 24            # à mettre dans DB_PASSWORD
./scripts/set-admin-password.sh # mot de passe de /admin
docker compose up -d --build    # http://localhost:8094
```

### Développement

```bash
docker compose up -d postgres                  # puis, pour l'atteindre hors Docker, publier 5432
cd backend && mvn spring-boot:run              # API sur :8080
cd frontend && npm install && npm run dev      # front sur :3000, /api relayé vers :8080
```

### Bureau 3D de l’accueil

La scène est dans `frontend/src/desk/` (objets dans `scene.js`, caméra et cadrages dans `engine.ts`), les
textes et captures des fiches dans `frontend/src/content/desk.ts` (images dans
`frontend/public/images/bureau/`, données privées floutées, aucune capture de Tima). Après une modification de la scène ou d’un cadrage,
régénérer l’affiche et la position des étiquettes :

```bash
cd frontend && npm run build && npm run affiches && npm run build
```

### Tests

```bash
cd backend && mvn verify                       # unitaires + intégration (Docker requis)
cd frontend && npm run lint && npm run test:unit && npm run build
cd frontend && npx playwright install chromium      # une fois, puis après une mise à jour de Playwright
cd frontend && npm run build && npm run test:a11y   # axe-core sur chaque page pré-générée
cd frontend && npm run build && npm run test:lighthouse   # seuils Lighthouse, Chrome ou Chromium requis
```

Le test d'accessibilité tourne aussi dans la CI et la fait échouer à la moindre violation WCAG 2.2 AA
détectée. Il n'en voit qu'une partie : le reste se contrôle à la main avec
[`docs/accessibilite.md`](docs/accessibilite.md).

La CI mesure aussi trois pages avec Lighthouse et échoue sous les seuils fixés : commandes, seuils et
poids du bundle dans [`docs/performance.md`](docs/performance.md).

## WebMCP

La page `/webmcp` démontre trois outils en lecture seule, définis dans `frontend/src/webmcp/` : `list_projects`,
`get_project` et `get_public_links`. Ils ne lisent que le contenu déjà public de `frontend/src/content/`.
Si le navigateur fournit `document.modelContext`, ils sont enregistrés au démarrage. Sinon, le polyfill du W3C
n'est téléchargé qu'après un clic sur la page. Pour essayer : `npm run test:unit` (outils, enregistrement,
politique CSP du snippet nginx), puis `npm run build && npm run test:a11y` (`e2e/webmcp.spec.ts` appelle les
outils via le polyfill). WebMCP reste un brouillon : la page en explique les limites.

## Design

Choix de typographie, de couleurs et de mise en page, et ce qu'on s'interdit : [`docs/design.md`](docs/design.md).

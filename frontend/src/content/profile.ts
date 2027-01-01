import type { Education, Experience, Skill, Testimonial } from './types'

export const profile = {
  name: 'Julien Lim',
  role: 'Développeur full-stack Java, React et IA',
  location: 'Île-de-France',
  /** Chaque paragraphe met en valeur un passage entre deux segments de texte. */
  intro: [
    [
      'Je suis Julien, ',
      'développeur full-stack spécialisé en Java, Spring Boot et React',
      '. J’intègre aussi des modèles et des agents IA dans mes applications. J’aime comprendre comment les choses fonctionnent et trouver des moyens d’automatiser les tâches qui me prennent du temps au quotidien.',
    ],
    [
      'C’est souvent comme ça que naissent mes applications. Je les héberge et les maintiens chez moi sur ',
      'mon Raspberry Pi 5',
      '. J’ai par exemple créé ClipShare pour transférer des fichiers entre mon téléphone et mon ordinateur sans passer par une messagerie. J’ai aussi développé un tableau de bord pour surveiller mes serveurs et vérifier que mes applications restent accessibles.',
    ],
    [
      'Pour faire évoluer ces applications, j’ai conçu ',
      'L’Atelier, une plateforme qui coordonne plusieurs agents IA',
      '. Chaque matin, j’y retrouve une sélection d’articles pour ma veille technologique. Les agents croisent cette veille avec les résultats des audits de mes projets pour me proposer des améliorations.',
    ],
    [
      'J’ai défini ',
      'le rôle de chaque agent, ses outils et ses droits d’accès',
      '. Une fois que j’ai validé un plan, un agent écrit le code sur une branche dédiée et un autre le relit. Je teste ensuite les changements avant de les mettre en ligne. C’est ainsi que j’ai intégré les tests automatiques d’accessibilité à ce portfolio.',
    ],
    [
      'Chez Takima, j’ai travaillé sur ',
      'Tima, le logiciel de suivi des candidatures',
      ' de l’entreprise. Pendant mon stage de fin d’études, j’ai développé une fonctionnalité qui préremplit les fiches de mission à partir des e-mails des clients et de leurs pièces jointes. Les recruteurs peuvent ainsi vérifier et compléter les informations sans tout ressaisir.',
    ],
  ],
  availability: 'Je recherche un CDI de développeur full-stack ou de développeur IA en Île-de-France. Je suis disponible dès maintenant.',
  linkedin: 'https://www.linkedin.com/in/lim-julien',
  github: 'https://github.com/Julien94k',
  repository: 'https://github.com/Julien94k/portfolio',
}

export const experiences: Experience[] = [
  {
    title: 'Développeur full-stack · Stage de fin d’études',
    organization: 'Takima',
    place: 'Bagneux (92)',
    period: 'd’avril à septembre 2026',
    summary:
      'Après huit semaines de formation interne, j’ai rejoint l’équipe qui développe Tima pour les recruteurs de Takima et d’une entreprise cliente. En quatre mois, j’ai livré une trentaine de fonctionnalités et de correctifs.',
    items: [
      'J’ai développé un outil qui extrait les informations des e-mails et des pièces jointes pour préremplir les fiches de mission avec Spring AI.',
      'J’ai intégré les API de Google Meet et Drive pour reprendre les éléments factuels des comptes rendus de Gemini dans les fiches d’évaluation.',
      'J’ai renforcé les contrôles d’accès aux dossiers des candidats et limité les champs que les freelances peuvent renseigner à l’inscription.',
      'J’ai travaillé sur les notifications par e-mail et l’ajout de participants externes aux entretiens, de la base de données jusqu’à l’interface React.',
      'J’ai corrigé un problème de recherche sur les prénoms accentués et débloqué un pipeline GitLab CI qui empêchait l’équipe d’avancer.',
    ],
    caseStudy: 'tima',
  },
]

export const education: Education[] = [
  {
    period: '2026',
    title: 'Master 2 Informatique, parcours IMPAIRS',
    organization: 'Université Paris Cité',
    degree: true,
    detail: 'Mention assez bien. J’ai notamment étudié les bases de données avancées, le génie logiciel et la conception d’interfaces graphiques.',
  },
  {
    period: 'avril – juin 2026',
    title: 'Programme interne « Master 3 »',
    organization: 'Takima',
    detail:
      'Pendant huit semaines, j’ai développé une place de marché en Java, puis en Kotlin, avec Spring Boot et PostgreSQL. J’ai travaillé sur les interfaces en React et Angular, les tests automatisés et le déploiement avec Docker et Kubernetes. Des développeurs de Takima ont relu mon code à chaque étape.',
  },
  {
    period: '2026',
    title: 'Kubernetes, GitOps, Helm et Apache Kafka',
    organization: 'Takima',
    detail:
      'J’ai appris à déployer des applications sur Kubernetes avec Helm et Argo CD. J’ai aussi étudié les échanges de messages entre producteurs et consommateurs avec Kafka.',
  },
  {
    period: '2024',
    title: 'Licence Informatique générale',
    organization: 'Université Paris Cité',
    degree: true,
    detail: 'Mention assez bien.',
  },
  {
    period: '2021 – 2023',
    title: 'Journée Francilienne de Programmation',
    organization: 'Concours de programmation',
  },
]

export const skills: Skill[] = [
  {
    name: 'Java et Spring Boot',
    context:
      'J’ai travaillé quatre mois sur l’API de Tima en Java 25 et Spring Boot 3.5. J’utilise aussi Spring Boot pour ManGuessr, JobRadar et ce site.',
  },
  {
    name: 'Spring Security et Keycloak',
    context:
      'Sur Tima, j’ai ajouté des contrôles pour vérifier qui peut consulter ou modifier chaque dossier de candidature. Sur ManGuessr, j’ai mis en place une authentification par jeton JWT.',
  },
  {
    name: 'Hibernate, PostgreSQL, Flyway',
    context: 'Chez Takima, j’ai utilisé Hibernate pour accéder aux données et Flyway pour faire évoluer le schéma PostgreSQL. Je les utilise aussi sur ManGuessr et JobRadar.',
  },
  {
    name: 'React et TypeScript',
    context:
      'Chez Takima, j’ai développé des écrans avec Next.js, TanStack Query et Tailwind. J’utilise aussi React pour mes projets web et React Native pour PianoLearn.',
  },
  {
    name: 'Tests',
    context:
      'J’écris des tests unitaires avec JUnit 5 et Mockito et des tests d’intégration avec Testcontainers. Sur ManGuessr, GitHub Actions exécute 263 tests à chaque envoi de code.',
  },
  {
    name: 'Conception et orchestration d’agents IA',
    context:
      'J’ai développé L’Atelier en Python avec FastAPI. J’y coordonne des agents spécialisés dans la veille, la planification, le développement et la revue de code. J’ai aussi développé un serveur MCP pour que mes assistants puissent consulter mes notes et retrouver les idées proposées par L’Atelier.',
  },
  {
    name: 'Intégration de modèles de langage',
    context:
      'J’ai utilisé Spring AI pour extraire des informations de documents dans Tima. Dans JobRadar, un modèle analyse les offres par lots et explique en quoi elles correspondent à mon profil.',
  },
  {
    name: 'Docker et intégration continue',
    context:
      'J’ai utilisé GitLab CI chez Takima. Pour mes projets web, j’automatise les tests avec GitHub Actions et je déploie les applications avec Docker Compose.',
  },
  {
    name: 'Kafka, Kubernetes, Helm, Argo CD',
    context: 'Sur Tima, j’ai travaillé sur un service qui envoie des e-mails à partir d’événements Kafka. J’ai découvert Kubernetes, Helm et Argo CD en formation chez Takima.',
  },
  {
    name: 'Kotlin et Angular',
    context: 'Pendant ma formation chez Takima, j’ai réécrit en Kotlin le serveur d’une application Java et développé une interface en Angular.',
  },
  { name: 'Travail en équipe', context: 'Chez Takima, nous travaillions par cycles de deux semaines en Scrumban. Chaque modification passait par une revue de code et une validation par l’équipe qualité avant la mise en production.' },
]

export const homelab =
  'Je déploie ce site et ManGuessr avec Docker Compose et je les rends accessibles via un tunnel Cloudflare. Pour accéder à mes outils privés en dehors de chez moi, j’ai configuré un VPN WireGuard.'

export const languages = 'Français (langue maternelle), anglais (B2).'

export const testimonial: Testimonial = {
  quote: [
    'Il a rapidement pris en main notre environnement technique : une application en microservices, avec un backend en Java / Spring / Hibernate et un front en React / Next.',
    'Julien a su s’approprier assez vite les outils d’intelligence artificielle appliqués au développement. Il les a utilisés de façon pertinente dans son travail quotidien, ce qui a eu un effet positif sur la vélocité de l’équipe.',
  ],
  author: 'Mathilde Lorrain',
  role: 'Engineering Manager chez Takima et responsable technique de mon équipe pendant le stage',
  context: 'Extrait de sa lettre de recommandation, octobre 2026',
}

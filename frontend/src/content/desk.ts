/**
 * Le bureau en 3D de l’accueil : chaque objet ouvre une fiche. Les projets qui ont une étude de cas
 * y renvoient ; les autres fiches décrivent ce qui tourne chez moi. Les captures sont de vrais
 * écrans de mes services, prises sur mon réseau (`public/images/bureau/`). Aucune capture de Tima.
 */

export type DeskObjectKey = 'tima' | 'manga' | 'piano' | 'jobradar' | 'portfolio' | 'atelier' | 'pi'

export type DeskShot = {
  src: string
  width: number
  height: number
  alt: string
  /** Légende sous la capture. */
  caption: string
  /** Libellé de sa miniature, quand la fiche a plusieurs captures. */
  label: string
  /** Capture de téléphone, montrée dans un cadre de téléphone. */
  phone?: boolean
}

export type DeskEntry = {
  key: string
  /** Libellé du bouton quand l’objet regroupe plusieurs fiches. */
  label: string
  type: string
  title: string
  summary: string
  detail: string
  /** Ce que fait le projet, en quelques points concrets. */
  points: string[]
  stack: string[]
  /** Étude de cas : son lien, ses liens externes et, sans capture, son visuel. */
  project?: string
  shots?: DeskShot[]
}

export type DeskObject = {
  key: DeskObjectKey
  /** Étiquette posée sur l’objet. */
  label: string
  /** Nom du groupe de boutons, quand il y a plusieurs fiches. */
  group?: string
  entries: DeskEntry[]
}

export const deskObjects: DeskObject[] = [
  {
    key: 'tima',
    label: 'Tima',
    entries: [
      {
        key: 'tima',
        label: 'Tima',
        type: 'Stage de fin d’études · Takima',
        title: 'Tima',
        summary: 'J’ai automatisé la préparation des missions dans un logiciel de recrutement en production.',
        detail:
          'Un e-mail et ses pièces jointes deviennent un brouillon structuré. Le recruteur vérifie les informations avant de valider.',
        points: [
          'Un LLM extrait l’intitulé, la durée, le lieu et les compétences ; le recruteur garde le dernier mot.',
          'Les droits d’accès de l’API sont vérifiés objet par objet, et chaque règle a son test.',
          'Quatre mois en production dans une équipe Scrumban : tickets, revue de code, QA, sprints de deux semaines.',
        ],
        stack: ['Java', 'Spring Boot', 'React', 'Spring AI'],
        project: 'tima',
      },
    ],
  },
  {
    key: 'manga',
    label: 'Manga',
    group: 'Projets autour du manga',
    entries: [
      {
        key: 'manguessr',
        label: 'ManGuessr',
        type: 'Jeu web',
        title: 'ManGuessr',
        summary: 'J’ai construit un jeu qui propose chaque jour un anime ou un manga à deviner.',
        detail:
          'Le serveur prépare les indices et valide les réponses. Chaque mode partage le même moteur de partie.',
        points: [
          'Un défi par jour et par mode, le même pour tous : images, personnages, générique, attributs, jaquette floutée.',
          'Les médias passent par un proxy à jetons signés : rien dans le navigateur ne trahit la réponse.',
          'Comptes, séries de victoires et classement ; 263 tests JUnit lancés par GitHub Actions à chaque push.',
        ],
        stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
        project: 'manguessr',
      },
      {
        key: 'trad',
        label: 'trad-manga',
        type: 'Traduction et lettrage',
        title: 'trad-manga',
        summary: 'J’ai écrit un outil qui traduit les bulles de manga du japonais vers le français ou l’anglais.',
        detail:
          'On lui donne un chapitre : il détecte le texte, efface le lettrage d’origine puis replace la traduction dans les bulles. La lecture et la traduction peuvent tourner entièrement en local.',
        points: [
          'Un modèle ONNX repère les bulles et le texte sur le processeur, sans carte graphique.',
          'Seules les zones de texte partent à Gemini, en mosaïque : quelques centaines de jetons par page au lieu de 2 500.',
          'Chaque lot rappelle les traductions des pages précédentes, pour garder les noms et le ton du chapitre.',
          'La traduction est lettrée dans la bulle, à la plus grande taille de police qui tient.',
        ],
        stack: ['Python', 'OpenCV', 'ONNX', 'Gemini'],
        shots: [
          {
            src: '/images/bureau/trad-manga.webp',
            width: 1200,
            height: 580,
            label: 'Import',
            caption: 'L’écran d’import : on dépose des pages ou une archive, puis on choisit la langue et le moteur.',
            alt: 'trad-manga : zone de dépôt des pages ou d’une archive .cbz, choix de la langue (français), du moteur (Gemini) et du nombre de pages par lot.',
          },
        ],
      },
    ],
  },
  {
    key: 'piano',
    label: 'PianoLearn',
    entries: [
      {
        key: 'pianolearn',
        label: 'PianoLearn',
        type: 'Application Android',
        title: 'PianoLearn',
        summary: 'J’ai fabriqué l’application qui m’aide à apprendre le piano sur mon vrai clavier.',
        detail:
          'Le téléphone reçoit les notes par USB-MIDI. Le séquenceur natif assure la synchronisation entre le son, la partition et les notes à l’écran.',
        points: [
          'Notes qui tombent et partition, de 25 à 150 % de la vitesse, main par main ou en boucle.',
          'Quatorze modules de cours, avec des exercices joués sur le vrai clavier et des révisions espacées.',
          'Un enregistrement de piano devient un morceau jouable, transcrit par un serveur sur mon Pi.',
        ],
        stack: ['React Native', 'Expo', 'Kotlin', 'MIDI'],
        project: 'pianolearn',
      },
    ],
  },
  {
    key: 'jobradar',
    label: 'JobRadar',
    entries: [
      {
        key: 'jobradar',
        label: 'JobRadar',
        type: 'Veille d’offres d’emploi',
        title: 'JobRadar',
        summary: 'Je cherche du travail avec un radar d’offres que j’ai écrit.',
        detail:
          'Il collecte plusieurs sources, retire les doublons et note les offres selon mon profil avec un LLM. Mon téléphone sonne pour les meilleures.',
        points: [
          'Les API de France Travail, Adzuna et Jooble, plus un collecteur : une annonce publiée trois fois n’apparaît qu’une fois.',
          'Des mots-clés pondérés trient d’abord ; seules les offres prometteuses partent au LLM, qui explique sa note.',
          'Je trie au clavier (retenir, masquer, postuler) et je suis mes candidatures au même endroit.',
        ],
        stack: ['Java', 'Spring Boot', 'PostgreSQL', 'React'],
        project: 'jobradar',
        shots: [
          {
            src: '/images/bureau/jobradar.webp',
            width: 1440,
            height: 900,
            label: 'Offres à trier',
            caption: 'Les offres du jour, notées et expliquées. Noms d’entreprises floutés.',
            alt: 'JobRadar : liste d’offres notées de 91 à 100, et le détail de la meilleure avec sa note, ce qui aide, ce qui freine et le dossier de candidature. Noms d’entreprises floutés.',
          },
        ],
      },
    ],
  },
  {
    key: 'portfolio',
    label: 'Ce portfolio',
    entries: [
      {
        key: 'portfolio',
        label: 'Ce portfolio',
        type: 'Le site que vous lisez',
        title: 'Ce portfolio',
        summary: 'Un portfolio dans la stack de mon stage, auto-hébergé comme le reste.',
        detail:
          'Les pages sont pré-générées en HTML. Le serveur ne fait que ce qui a besoin d’un serveur : le formulaire de contact et les mesures du Pi.',
        points: [
          'Ce bureau est dessiné en code avec three.js, et ne se télécharge qu’au premier geste du visiteur.',
          'Score Lighthouse de 100 sur ordinateur, et des tests d’accessibilité axe-core dans la CI.',
          'Un formulaire de contact filtré en plusieurs couches, sans adresse e-mail exposée.',
        ],
        stack: ['Java', 'Spring Boot', 'React', 'three.js'],
        project: 'portfolio',
        shots: [
          {
            src: '/images/bureau/portfolio-mobile.webp',
            width: 780,
            height: 1688,
            label: 'Sur téléphone',
            caption: 'Sur téléphone, le bureau occupe le haut de l’écran et la fiche s’ouvre dessous.',
            alt: 'Ce portfolio sur un téléphone : le bureau en 3D en haut de l’écran, avec ses étiquettes.',
            phone: true,
          },
        ],
      },
    ],
  },
  {
    key: 'atelier',
    label: 'L’Atelier',
    entries: [
      {
        key: 'atelier',
        label: 'L’Atelier',
        type: 'Agents IA · amélioration continue et veille',
        title: 'L’Atelier',
        summary:
          'J’ai créé un atelier d’agents IA qui améliore mes projets en continu et fait ma veille technologique.',
        detail:
          'Il lit l’actualité et audite mes dépôts, puis me propose des améliorations. Quand j’en accepte une, des agents enquêtent, écrivent un plan et le réalisent sur une branche. Rien n’est fusionné ni mis en ligne sans ma validation.',
        points: [
          'Veille : chaque matin, il collecte GitHub, Hacker News, dev.to et des flux RSS, et publie une édition d’actualités IA en français, chaque information avec sa source.',
          'Idées : il audite mes projets (Git, README, liens morts, Lighthouse) et compare les compétences demandées par les offres que je vise à ce que mes projets prouvent.',
          'Réalisation : enquête, plan, code sur une branche, relecture par un second agent, aperçu à tester, puis mise en ligne avec retour arrière si le contrôle de santé échoue.',
          'Déjà en ligne grâce à lui : les tests d’accessibilité, Lighthouse en CI et les outils WebMCP de ce portfolio.',
          'Il s’améliore lui-même : chaque semaine, un agent relit mes décisions et propose de régler ses prompts ou ses modèles, testés d’abord sur mes tris passés.',
        ],
        stack: ['Python', 'FastAPI', 'React', 'MCP', 'Claude', 'Gemini'],
        shots: [
          {
            src: '/images/bureau/atelier-boite.webp',
            width: 1440,
            height: 900,
            label: 'Idées proposées',
            caption: 'La boîte de réception : les idées tirées de la veille et des audits, à accepter ou refuser.',
            alt: 'L’Atelier, boîte de réception : dix idées d’amélioration pour mes projets, dont une détaillée avec sa raison, son intérêt pour le recrutement et sa source, et les boutons Accepter et planifier ou Refuser.',
          },
          {
            src: '/images/bureau/atelier-idees.webp',
            width: 1440,
            height: 560,
            label: 'Mises en ligne',
            caption: 'Neuf améliorations réalisées par les agents et déjà en ligne, sur le portfolio, ManGuessr et d’autres projets.',
            alt: 'L’Atelier, page Idées : neuf idées en ligne, dont les outils WebMCP, Lighthouse en CI et les tests d’accessibilité du portfolio.',
          },
          {
            src: '/images/bureau/atelier-actus.webp',
            width: 1440,
            height: 900,
            label: 'Actualités IA',
            caption: 'L’édition du matin : les actualités de l’IA, classées par thème, chacune avec sa source.',
            alt: 'L’Atelier, Actualités IA : un article à la une, des onglets par thème (modèles, recherche, puces et GPU, open source, développement) et une colonne À suivre aussi.',
          },
        ],
      },
    ],
  },
  {
    key: 'pi',
    label: 'Raspberry Pi',
    group: 'Vues de l’infrastructure',
    entries: [
      {
        key: 'pi',
        label: 'Serveurs',
        type: 'Hébergement',
        title: 'Raspberry Pi',
        summary: 'J’héberge mes projets chez moi sur un Raspberry Pi 5 et un Dell Inspiron.',
        detail:
          'Le Pi sert les sites publics et mes outils privés. Le Dell, sous Debian, accueille trad-manga et un GitLab privé qui garde une copie de mes dépôts.',
        points: [
          'Ce site et ManGuessr sont publics, derrière un tunnel Cloudflare : aucun port ouvert sur ma box.',
          'Le reste n’est accessible que depuis mon réseau, ou de l’extérieur par un VPN WireGuard.',
          'Tout tourne en Docker Compose ou en services systemd, et une sauvegarde chiffrée part chaque nuit.',
        ],
        stack: ['Docker Compose', 'Debian', 'WireGuard', 'Cloudflare Tunnel'],
        shots: [
          {
            src: '/images/bureau/serveurs.webp',
            width: 1440,
            height: 880,
            label: 'Services',
            caption: 'Ce qui tourne chez moi, vu par mon dashboard : services privés, services publics et quotas des IA.',
            alt: 'Dashboard : onze services privés et trois services publics en ligne avec leur temps de réponse, puis l’usage des quotas de Claude, Codex, Gemini et d’autres fournisseurs d’IA.',
          },
        ],
      },
      {
        key: 'dashboard',
        label: 'Dashboard',
        type: 'Supervision du Pi et du Dell',
        title: 'Dashboard',
        summary:
          'J’ai construit un tableau de bord pour voir l’état des deux machines, de leurs services et de ma connexion.',
        detail:
          'Il suit le processeur, la mémoire, le stockage et la disponibilité. Une vue Écosystème IA relie les appels aux services qui les ont déclenchés.',
        points: [
          'Température, charge, mémoire et disques des deux machines, avec leur historique.',
          'Chaque service est testé en continu, et une panne s’affiche tout de suite.',
          'Chaque requête envoyée à une IA est journalisée : quel service l’a lancée, vers quel modèle, combien de jetons.',
        ],
        stack: ['Python', 'Flask', 'SQLite'],
        shots: [
          {
            src: '/images/dashboard-demo.webp',
            width: 1440,
            height: 710,
            label: 'Machines',
            caption: 'La vue des machines, avec des données de démonstration.',
            alt: 'Mon dashboard : services privés et publics en ligne, température du Raspberry Pi sur 24 heures, processeur, mémoire, stockage et connexion internet. Données de démonstration.',
          },
          {
            src: '/images/bureau/dashboard-ecosysteme.webp',
            width: 1440,
            height: 900,
            label: 'Écosystème IA',
            caption: 'L’écosystème IA : chaque service relié aux modèles qu’il appelle, sur les dernières 24 heures.',
            alt: 'Dashboard, Écosystème IA : 615 requêtes en 24 heures, une carte des flux qui relie mes services (terminal, JobRadar, l’Atelier…) à Claude, Codex, Gemini et d’autres modèles, et leur répartition.',
          },
        ],
      },
      {
        key: 'outils',
        label: 'Petits outils',
        type: 'Ce qui ne sert qu’à moi',
        title: 'Petits outils',
        summary: 'Quand un outil me manque, je l’écris. Ils tournent sur mon réseau, à côté du reste.',
        detail: 'Je les ouvre depuis mon téléphone ou mon PC, chez moi ou par le VPN.',
        points: [
          'ClipShare : pour passer un fichier ou une note de mon téléphone à mon PC sans messagerie, mis à jour en direct.',
          'AI Radar : ma veille sur les modèles d’IA, leurs annonces, leurs prix et leurs performances, avec des sources classées par fiabilité.',
        ],
        stack: ['Python', 'Flask', 'FastAPI', 'WebSocket'],
        shots: [
          {
            src: '/images/bureau/clipshare.webp',
            width: 1440,
            height: 900,
            label: 'ClipShare',
            caption: 'ClipShare : du texte, des fichiers et des dossiers partagés entre mes appareils.',
            alt: 'ClipShare : champ de texte à partager, boutons Fichiers et Dossier, jauge de stockage et contenu d’un dossier.',
          },
          {
            src: '/images/bureau/ai-radar.webp',
            width: 1440,
            height: 900,
            label: 'AI Radar',
            caption: 'AI Radar : les nouveaux modèles avec leur prix, puis les actualités filtrées par sujet.',
            alt: 'AI Radar : cartes des nouveaux modèles des 14 derniers jours avec leur prix, recherche, filtres par sujet et liste d’articles.',
          },
        ],
      },
    ],
  },
]

/** L’écran du dashboard, à droite du bureau, ouvre la fiche Dashboard du Raspberry Pi. */
export const deskAliases: Record<string, { object: DeskObjectKey; entry: string }> = {
  dashboard: { object: 'pi', entry: 'dashboard' },
}

export function findDeskObject(key: string): DeskObject | undefined {
  return deskObjects.find((item) => item.key === key)
}

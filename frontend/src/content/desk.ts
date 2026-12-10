/**
 * Le bureau en 3D de l’accueil : chaque objet ouvre une fiche. Les projets qui ont une étude de cas
 * reprennent son visuel et y renvoient ; les autres fiches décrivent ce qui tourne chez moi.
 */

export type DeskObjectKey = 'tima' | 'manga' | 'piano' | 'jobradar' | 'portfolio' | 'atelier' | 'pi'

/** Visuel propre au bureau, pour les fiches sans étude de cas. */
export type DeskVisual = 'trad' | 'workflow' | 'infra' | 'dashboard' | 'tools'

export type DeskEntry = {
  key: string
  /** Libellé du bouton quand l’objet regroupe plusieurs fiches. */
  label: string
  type: string
  title: string
  summary: string
  detail: string
  stack: string[]
  /** Étude de cas : son visuel, son lien et ses liens externes. */
  project?: string
  visual?: DeskVisual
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
          'Il détecte le texte, efface le lettrage d’origine puis replace la traduction dans les bulles. La lecture et la traduction peuvent tourner en local.',
        stack: ['Python', 'OpenCV', 'ONNX', 'OCR'],
        visual: 'trad',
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
        stack: ['Java', 'Spring Boot', 'PostgreSQL', 'React'],
        project: 'jobradar',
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
        stack: ['Java', 'Spring Boot', 'React', 'three.js'],
        project: 'portfolio',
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
        type: 'Orchestration d’agents',
        title: 'L’Atelier',
        summary: 'J’ai créé un outil auto-hébergé qui transforme mes idées de projet en plans et en aperçus testables.',
        detail:
          'Le routeur choisit un fournisseur selon les quotas et la confidentialité. Chaque étape attend ma validation avant de passer à la suivante.',
        stack: ['Python', 'FastAPI', 'React', 'MCP'],
        visual: 'workflow',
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
          'Le Pi sert les sites publics et plusieurs outils locaux. Le Dell accueille les projets qui tournent sur Debian et mes dépôts Git privés.',
        stack: ['Docker Compose', 'Debian', 'WireGuard', 'Cloudflare Tunnel'],
        visual: 'infra',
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
        stack: ['Python', 'Flask', 'SQLite'],
        visual: 'dashboard',
      },
      {
        key: 'outils',
        label: 'Petits outils',
        type: 'Ce qui ne sert qu’à moi',
        title: 'Petits outils',
        summary: 'Quand un outil me manque, je l’écris. Ils tournent sur mon réseau, à côté du reste.',
        detail: 'Je les ouvre depuis mon téléphone ou mon PC, chez moi ou par le VPN.',
        stack: ['Python', 'Flask', 'FastAPI'],
        visual: 'tools',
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

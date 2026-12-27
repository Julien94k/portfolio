/**
 * Le bureau en 3D de l’accueil : chaque objet ouvre une fiche. Les projets qui ont une étude de cas
 * y renvoient ; les autres fiches décrivent ce qui tourne chez moi. Les captures sont de vrais
 * écrans de mes services, prises sur mon réseau (`public/images/bureau/`). Aucune capture de Tima.
 */

export type DeskObjectKey = 'tima' | 'manga' | 'piano' | 'jobradar' | 'dokkan' | 'portfolio' | 'atelier' | 'pi'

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
        summary: 'Chez Takima, j’ai automatisé une partie de la saisie des fiches de mission.',
        detail:
          'À partir de l’e-mail du client et de ses pièces jointes, Tima propose une fiche que le recruteur peut compléter et valider.',
        points: [
          'J’ai utilisé Spring AI pour extraire l’intitulé de la mission, sa durée, le lieu et les compétences demandées.',
          'J’ai aussi renforcé et testé les contrôles d’accès aux dossiers des candidats.',
          'En quatre mois dans l’équipe, j’ai livré une trentaine de fonctionnalités et de correctifs.',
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
        summary: 'J’ai créé un jeu où vous devez reconnaître un anime ou un manga à partir de quelques indices.',
        detail:
          'Selon le mode de jeu, vous pouvez vous aider d’un générique, de personnages ou d’une couverture qui devient de plus en plus nette.',
        points: [
          'Tous les joueurs relèvent le même défi du jour dans chaque mode et peuvent comparer leurs scores.',
          'Le serveur masque les noms des fichiers pour éviter qu’ils ne révèlent la réponse.',
          'GitHub Actions exécute les 263 tests du jeu à chaque envoi de code.',
        ],
        stack: ['Java', 'Spring Boot', 'React', 'PostgreSQL'],
        project: 'manguessr',
      },
      {
        key: 'trad',
        label: 'trad-manga',
        type: 'Traduction et lettrage',
        title: 'trad-manga',
        summary: 'J’ai développé un outil pour traduire des mangas du japonais vers le français ou l’anglais.',
        detail:
          'L’outil repère les dialogues, efface le texte japonais et insère la traduction dans les bulles. Il peut traiter un chapitre entièrement en local.',
        points: [
          'Un modèle ONNX détecte les bulles et le texte sans carte graphique.',
          'Quand j’utilise Gemini, je regroupe les zones de texte dans une seule image. Je passe ainsi de 2 500 jetons par page à quelques centaines.',
          'Le modèle reçoit les traductions précédentes pour conserver les noms et le ton des dialogues.',
          'La taille du texte s’adapte à l’espace disponible dans chaque bulle.',
        ],
        stack: ['Python', 'OpenCV', 'ONNX', 'Gemini'],
        shots: [
          {
            src: '/images/bureau/trad-manga.webp',
            width: 1200,
            height: 580,
            label: 'Import',
            caption: 'Je dépose les pages ou une archive, puis je choisis la langue et le moteur de traduction.',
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
        summary: 'J’ai créé PianoLearn pour apprendre le piano sur mon Yamaha P-145.',
        detail:
          'Je branche mon piano à mon téléphone en USB. L’application reconnaît les notes que je joue et peut attendre que je trouve la bonne note avant de poursuivre.',
        points: [
          'Je peux ralentir un morceau, répéter un passage en boucle ou travailler chaque main séparément.',
          'Les quatorze modules de cours alternent exercices au clavier et révisions.',
          'J’ai aussi développé un service qui transcrit les enregistrements de piano en notes sur mon Raspberry Pi.',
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
        type: 'Recherche d’emploi',
        title: 'JobRadar',
        summary: 'J’ai développé JobRadar pour regrouper les offres d’emploi et suivre mes candidatures.',
        detail:
          'Quand une annonce correspond à mon profil, je reçois une notification sur mon téléphone avec un lien vers l’offre.',
        points: [
          'JobRadar compare les annonces de France Travail, Adzuna et Jooble pour éliminer les doublons.',
          'Après un premier tri par mots-clés, un modèle de langage évalue les offres et explique la note qu’il leur attribue.',
          'Des raccourcis clavier me permettent de retenir une offre, de la masquer ou d’indiquer que j’ai postulé.',
        ],
        stack: ['Java', 'Spring Boot', 'PostgreSQL', 'React'],
        project: 'jobradar',
        shots: [
          {
            src: '/images/bureau/jobradar.webp',
            width: 1440,
            height: 900,
            label: 'Offres à trier',
            caption: 'Les annonces du jour et le détail de leur évaluation. J’ai masqué les noms des entreprises.',
            alt: 'JobRadar affiche les offres classées par note. Le panneau de droite présente les points forts et les réserves pour l’offre sélectionnée, ainsi que le dossier de candidature.',
          },
        ],
      },
    ],
  },
  {
    key: 'dokkan',
    label: 'Dokkan Boss',
    entries: [
      {
        key: 'dokkan-boss',
        label: 'Dokkan Boss',
        type: 'Application Android',
        title: 'Dokkan Boss',
        summary:
          'Je joue à Dokkan Battle, un jeu où il faut prévoir les dégâts des boss. J’ai créé une application qui lit l’écran et fait le calcul à ma place.',
        detail:
          'Une bulle reste affichée par-dessus le jeu. Elle reconnaît le combat en cours et, quand j’ouvre la fiche d’un personnage, estime les dégâts qu’il va recevoir.',
        points: [
          'La lecture du texte se fait sur le téléphone. Aucune image de l’écran n’est envoyée ailleurs.',
          'L’application suit la phase, le tour et la vie du boss pendant le combat.',
          'Chaque nuit, mon Raspberry Pi cherche les nouveaux boss. L’application ne télécharge que les fichiers qui ont changé.',
        ],
        stack: ['Java', 'Android', 'ML Kit', 'JavaScript', 'Python'],
        project: 'dokkan-boss',
        shots: [
          {
            src: '/images/bureau/dokkan-boss-combat.webp',
            width: 780,
            height: 1734,
            label: 'En combat',
            caption: 'La bulle, en haut à gauche, affiche la vie du boss et la puissance de ses attaques.',
            alt: 'Un combat de Dokkan Battle. En haut à gauche, la bulle de Dokkan Boss affiche la phase, la vie du boss et la puissance de ses attaques.',
            phone: true,
          },
          {
            src: '/images/bureau/dokkan-boss-degats.webp',
            width: 780,
            height: 1734,
            label: 'Dégâts estimés',
            caption: 'Quand j’ouvre la fiche d’un personnage, l’application calcule ce qu’il va recevoir.',
            alt: 'La fiche d’un personnage est ouverte dans le jeu. Par-dessus, Dokkan Boss affiche sa défense, sa réduction de dégâts et les dégâts estimés : zéro pour l’attaque normale comme pour l’attaque spéciale.',
            phone: true,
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
        type: 'Site personnel',
        title: 'Ce portfolio',
        summary: 'J’ai repris les technologies de mon stage chez Takima pour développer ce site en React et Spring Boot.',
        detail:
          'React génère les pages HTML à l’avance. L’API gère le formulaire de contact, la consultation des messages et les mesures du Raspberry Pi.',
        points: [
          'Le navigateur charge la scène 3D à votre première interaction avec la page.',
          'Le site a obtenu un score Lighthouse de 100 sur ordinateur. J’ai intégré les tests d’accessibilité avec axe-core à la chaîne de déploiement.',
          'Le formulaire filtre les envois automatisés et me permet de garder mon adresse e-mail privée.',
        ],
        stack: ['Java', 'Spring Boot', 'React', 'three.js'],
        project: 'portfolio',
        shots: [
          {
            src: '/images/bureau/portfolio-mobile.webp',
            width: 780,
            height: 1688,
            label: 'Sur téléphone',
            caption: 'Sur téléphone, la fiche du projet s’ouvre sous le bureau.',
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
        type: 'Orchestration d’agents IA',
        title: 'L’Atelier',
        summary:
          'J’ai conçu L’Atelier pour relier ma veille technologique aux besoins de mes applications.',
        detail:
          'Chaque matin, je reçois une synthèse de l’actualité de l’IA. Des agents croisent cette veille avec les résultats des audits de mes projets pour me proposer des améliorations.',
        points: [
          'J’ai défini les outils et les données accessibles à chaque agent en fonction de sa mission.',
          'Si un modèle est indisponible, L’Atelier en choisit un autre en tenant compte des quotas et de la confidentialité des données.',
          'Après validation du plan, Claude prépare les modifications sur une branche dédiée et Codex relit le code. Je teste le résultat avant la mise en ligne.',
          'Pour évaluer un nouveau réglage de l’agent qui trie les idées, je compare ses choix à mes décisions passées.',
          'J’ai utilisé L’Atelier pour intégrer les tests d’accessibilité, Lighthouse et les outils WebMCP à ce site.',
        ],
        stack: ['Python', 'FastAPI', 'React', 'MCP', 'Claude', 'Codex', 'Gemini'],
        shots: [
          {
            src: '/images/bureau/atelier-boite.webp',
            width: 1440,
            height: 900,
            label: 'Idées proposées',
            caption: 'Je peux accepter ou refuser les idées issues de la veille et de l’analyse de mes projets.',
            alt: 'La boîte de réception de L’Atelier contient dix propositions. La fiche ouverte précise l’origine de l’idée et son intérêt pour ma recherche d’emploi.',
          },
          {
            src: '/images/bureau/atelier-idees.webp',
            width: 1440,
            height: 560,
            label: 'Mises en ligne',
            caption: 'Neuf améliorations déployées sur ce portfolio, ManGuessr et d’autres projets.',
            alt: 'L’Atelier, page Idées : neuf idées en ligne, dont les outils WebMCP, Lighthouse en CI et les tests d’accessibilité du portfolio.',
          },
          {
            src: '/images/bureau/atelier-actus.webp',
            width: 1440,
            height: 900,
            label: 'Actualités IA',
            caption: 'La synthèse du matin regroupe les actualités par thème et indique leurs sources.',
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
          'Le Raspberry Pi héberge mes sites et la plupart de mes outils. Sur le Dell, j’ai installé trad-manga et un serveur GitLab privé qui conserve une copie de mes dépôts.',
        points: [
          'Un tunnel Cloudflare rend ce site et ManGuessr accessibles au public sans ouvrir de port sur ma box.',
          'Quand je suis en déplacement, je passe par un VPN WireGuard pour accéder à mes outils privés.',
          'Je gère mes services avec Docker Compose ou systemd et je les sauvegarde automatiquement chaque nuit dans une archive chiffrée.',
        ],
        stack: ['Docker Compose', 'Debian', 'WireGuard', 'Cloudflare Tunnel'],
        shots: [
          {
            src: '/images/bureau/serveurs.webp',
            width: 1440,
            height: 880,
            label: 'Services',
            caption: 'Mon tableau de bord affiche les services publics et privés ainsi que les quotas des modèles d’IA.',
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
          'J’ai développé un tableau de bord pour surveiller mes deux serveurs et ma connexion Internet.',
        detail:
          'Je peux y vérifier la disponibilité de mes applications et suivre leur utilisation des modèles d’IA.',
        points: [
          'Je consulte l’historique de la température, de la charge du processeur, de la mémoire et de l’espace disque.',
          'Le tableau de bord vérifie régulièrement que chaque service répond et signale les pannes.',
          'Pour chaque requête, j’enregistre le service à l’origine de l’appel, le modèle utilisé et le nombre de jetons consommés.',
        ],
        stack: ['Python', 'Flask', 'SQLite'],
        shots: [
          {
            src: '/images/dashboard-demo.webp',
            width: 1440,
            height: 710,
            label: 'Machines',
            caption: 'État des deux serveurs avec des données de démonstration.',
            alt: 'Mon dashboard : services privés et publics en ligne, température du Raspberry Pi sur 24 heures, processeur, mémoire, stockage et connexion internet. Données de démonstration.',
          },
          {
            src: '/images/bureau/dashboard-ecosysteme.webp',
            width: 1440,
            height: 900,
            label: 'Écosystème IA',
            caption: 'Cette vue indique quels modèles chaque service a utilisés au cours des dernières 24 heures.',
            alt: 'Le graphique répartit 615 requêtes sur 24 heures entre les services qui les ont envoyées et les modèles sollicités.',
          },
        ],
      },
      {
        key: 'outils',
        label: 'Petits outils',
        type: 'Applications personnelles',
        title: 'Petits outils',
        summary: 'J’utilise ClipShare pour partager des fichiers entre mes appareils et AI Radar pour ma veille technologique.',
        detail: 'Les deux applications sont accessibles depuis mon téléphone et mon ordinateur, chez moi ou via mon VPN.',
        points: [
          'Avec ClipShare, je peux transférer un fichier ou une note entre mes appareils sans passer par une messagerie.',
          'AI Radar me permet de comparer les prix et les performances des modèles d’IA et de suivre les annonces par ordre de fiabilité des sources.',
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
            caption: 'Je peux comparer les tarifs des nouveaux modèles et filtrer les actualités par sujet.',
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

import { testimonial } from './profile'
import type { Project } from './types'

export const projects: Project[] = [
  {
    slug: 'tima',
    name: 'Tima',
    headline: ['Tima, le logiciel de recrutement de Takima', 'Mon stage de développeur full-stack'],
    illustration: 'tima',
    title: 'Tima, l’outil de recrutement de Takima',
    summary:
      'Chez Takima, j’ai automatisé une partie de la saisie des fiches de mission et renforcé les contrôles d’accès aux dossiers des candidats.',
    tagline:
      'Pendant mon stage de fin d’études chez Takima, j’ai travaillé quatre mois sur Tima. J’ai notamment aidé les recruteurs à préparer leurs fiches de mission à partir des e-mails des clients.',
    context: 'Stage de fin d’études chez Takima',
    period: 'juin – septembre 2026',
    role: 'Développeur full-stack stagiaire dans l’équipe Tima',
    stack: [
      'Java 25',
      'Spring Boot 3.5',
      'Hibernate',
      'PostgreSQL',
      'Flyway',
      'Kafka',
      'Spring AI',
      'Keycloak',
      'Next.js',
      'React',
      'TypeScript',
      'GitLab CI',
    ],
    links: [],
    sections: [
      {
        heading: 'Comment les recruteurs utilisent Tima',
        blocks: [
          'Les recruteurs de Takima utilisent Tima pour suivre les candidatures, du premier contact à la décision finale. Ils peuvent y planifier les entretiens, écrire aux candidats et consulter les évaluations de leurs collègues.',
          'L’interface est développée en React avec Next.js. L’API Spring Boot gère les règles métier et les droits d’accès. Un service distinct traite les demandes d’envoi d’e-mails via Kafka pour que les recruteurs puissent continuer à travailler même si la messagerie ralentit.',
          'Comme je travaillais dans la même entreprise que les recruteurs, je pouvais leur demander directement comment ils utilisaient Tima et recueillir leurs retours après chaque mise en production.',
        ],
      },
      {
        heading: 'Préremplir les fiches de mission à partir des e-mails',
        blocks: [
          'Pour chaque nouvelle mission, les recruteurs recopiaient l’intitulé, la durée, le lieu et les compétences demandées depuis un e-mail ou ses pièces jointes. J’ai intégré un modèle de langage avec Spring AI pour extraire ces informations et préparer un brouillon que le recruteur peut corriger avant de le valider.',
          'Pour que l’application puisse exploiter les réponses du modèle, j’ai défini le format attendu à partir d’une classe Java. Le modèle reçoit ce format sous forme de schéma JSON. Si la réponse est incomplète, l’application tente de la reconstituer et signale les erreurs qui justifient un nouvel essai.',
          'J’ai aussi utilisé les API de Google Meet et Drive pour récupérer les comptes rendus d’entretien générés par Gemini. Tima reprend les éléments factuels dans la fiche d’évaluation et laisse au recruteur le soin de rédiger son appréciation.',
          'Enfin, j’ai rendu le choix du fournisseur configurable. L’équipe a ainsi pu passer d’OpenAI à OpenRouter sans modifier le code.',
        ],
      },
      {
        heading: 'Anticiper la mise en production',
        blocks: [
          'Pour choisir les champs à préremplir, j’ai consulté ma responsable technique et plusieurs collègues qui menaient des entretiens. Le développement était terminé en avance, mais j’avais oublié de demander l’activation des API Google Meet et Drive en production.',
          'La personne habilitée à les activer était en congé. Cet oubli a retardé la mise en ligne de deux semaines.',
          'Depuis, je vérifie dès le début d’une tâche les accès nécessaires au déploiement et les démarches qui dépendent d’une autre équipe.',
        ],
      },
      {
        heading: 'Contrôler l’accès aux dossiers des candidats',
        blocks: [
          'Deux recruteurs peuvent avoir le même rôle dans Tima et suivre des candidats différents. Pour chaque opération, l’API doit donc vérifier que la personne connectée est autorisée à intervenir sur le dossier concerné.',
          'J’ai créé des contrôles réutilisables avec Spring Security et passé en revue les routes concernées. Pour le formulaire public d’inscription des freelances, j’ai également défini la liste des champs autorisés afin de réserver l’attribution des rôles à l’équipe interne.',
          'J’ai écrit un test pour chaque règle d’accès. Si une modification supprime un contrôle, le test correspondant échoue.',
        ],
      },
      {
        heading: 'Pourquoi certains prénoms accentués restaient introuvables',
        blocks: [
          'Les recruteurs ne retrouvaient pas certains candidats en cherchant leur prénom. Sur mon poste, la même recherche fonctionnait. J’ai vérifié la requête et l’encodage de la base avant de comparer les caractères eux-mêmes.',
          'En Unicode, un « é » peut s’écrire avec un seul caractère ou avec un « e » suivi d’un accent. Les deux formes sont identiques à l’écran, mais le moteur de recherche les traitait différemment.',
          {
            language: 'java',
            caption: 'La normalisation donne la même représentation aux deux formes avant la suppression des accents.',
            code: 'String normalized = Normalizer.normalize(search, Normalizer.Form.NFD)\n        .replaceAll("\\\\p{InCombiningDiacriticalMarks}", "");',
          },
          'J’ai normalisé le texte avant de supprimer les accents et ajouté un test qui vérifie que les deux écritures donnent les mêmes résultats.',
        ],
      },
      {
        heading: 'Suivre plusieurs candidatures pour une même personne',
        blocks: [
          'Une entreprise cliente souhaitait pouvoir associer un candidat à plusieurs postes. Nous devions intégrer cette possibilité tout en conservant le fonctionnement habituel de Tima pour les autres équipes.',
          'Notre première version a révélé que plusieurs écrans supposaient qu’un candidat ne postulait qu’à un seul poste. Nous avons repris ensemble le parcours de candidature, puis adapté la fiche candidat, les entretiens et le tableau de bord.',
          'J’avais sous-estimé le nombre d’écrans concernés. Pour estimer une évolution de ce type, je commence désormais par suivre le parcours de l’utilisateur et repérer chaque endroit où l’application utilise la donnée qui va changer.',
        ],
      },
      {
        heading: 'Ce que j’en retiens',
        blocks: [
          'En rejoignant l’équipe, j’ai dû apprendre à me repérer dans une application que je ne connaissais pas. La méthode qui m’a le plus aidé a été de partir d’une action à l’écran, de suivre la requête jusqu’à l’API, puis de lire les tests associés.',
          'Au fil du stage, j’ai pu prendre en charge des fonctionnalités complètes, depuis les migrations de base de données avec Flyway jusqu’aux écrans React.',
        ],
      },
    ],
    testimonial,
  },
  {
    slug: 'manguessr',
    name: 'ManGuessr',
    headline: ['ManGuessr', 'Un anime ou un manga à deviner chaque jour'],
    title: 'ManGuessr',
    summary:
      'J’ai créé un jeu de devinettes sur les animes et les mangas. Le serveur prépare les indices et vérifie les réponses pour que les noms des fichiers ne dévoilent pas la solution.',
    tagline:
      'Pouvez-vous reconnaître un anime à son générique ou un manga à sa couverture floutée ? Chaque jour, ManGuessr propose les mêmes défis à tous les joueurs.',
    context: 'Projet personnel',
    period: '2026',
    role: 'Conception, développement et hébergement',
    stack: [
      'Java 21',
      'Spring Boot 3',
      'Spring Security (JWT)',
      'Spring Data JPA',
      'PostgreSQL',
      'React',
      'TypeScript',
      'Docker Compose',
      'nginx',
      'GitHub Actions',
    ],
    links: [
      { label: 'Jouer', href: 'https://manguessr.julienhome.com' },
      { label: 'Code source', href: 'https://github.com/Julien94k/manguessr' },
    ],
    image: {
      src: '/images/manguessr-accueil.webp',
      alt: 'Page d’accueil de ManGuessr : le défi du jour, avec la liste des modes de jeu Anime et Manga.',
      width: 1440,
      height: 900,
      kind: 'screen',
    },
    sections: [
      {
        heading: 'Le jeu',
        blocks: [
          'Je me suis inspiré d’AniGuessr pour créer plusieurs modes de jeu. Vous pouvez reconnaître une série à partir de quatre personnages, deviner un titre en comparant ses caractéristiques à celles de vos réponses précédentes ou vous aider d’images de plus en plus précises.',
          'Chaque mode propose un défi quotidien et vous pouvez aussi jouer en illimité. Avec un compte, vous retrouvez vos statistiques, vos séries de victoires et votre place au classement.',
        ],
      },
      {
        heading: 'Un moteur commun à tous les modes de jeu',
        blocks: [
          'J’ai regroupé la gestion des parties et le calcul du score côté serveur. Pour ajouter un mode, il me suffit de définir les œuvres à sélectionner, les indices à afficher et les règles de validation des réponses.',
          'Je construis le catalogue à partir de trois API publiques, AniList, MangaDex et AnimeThemes. Lors de l’import, le serveur regroupe les saisons d’une même série et respecte les limites de requêtes propres à chaque source.',
        ],
      },
      {
        heading: 'Éviter de révéler la réponse dans les indices',
        blocks: [
          'Le nom d’un fichier audio ou l’adresse d’une image suffit parfois à donner la réponse. J’ai donc mis en place un proxy qui utilise des jetons signés pour masquer les adresses d’origine.',
          'Le serveur recadre ou floute les images avant de les envoyer au navigateur. Pour une couverture floutée, par exemple, le joueur ne reçoit l’image nette qu’à la fin de la partie.',
        ],
      },
      {
        heading: 'Réduire le temps de chargement sur Raspberry Pi',
        blocks: [
          'Le traitement des images sollicitait beaucoup le processeur du Raspberry Pi. J’ai choisi un algorithme qui applique le flou en plusieurs passes et je conserve les images obtenues sur disque.',
          'En préparant les indices dès la création de la partie, j’ai ramené le temps de chargement de la première image d’environ 0,9 seconde à quelques millisecondes. La mise en cache de la liste des modes a aussi réduit le temps de chargement de l’accueil de 1,6 seconde à 6 millisecondes.',
        ],
      },
      {
        heading: 'Héberger un jeu accessible au public',
        blocks: [
          'J’héberge ManGuessr chez moi et je le rends accessible via un tunnel Cloudflare. J’ai configuré nginx pour limiter le nombre de connexions et de créations de parties par visiteur.',
          'Lors des tests, j’ai constaté que nginx attribuait la même adresse à tous les joueurs, celle du tunnel. Un seul joueur risquait donc de bloquer les autres. J’ai corrigé la configuration pour tenir compte de l’adresse du visiteur transmise par Cloudflare.',
          'J’ai également adapté la redirection vers HTTPS pour qu’elle fonctionne avec le tunnel tout en préservant l’accès depuis mon réseau local.',
          'À chaque envoi de code, GitHub Actions exécute les 263 tests unitaires et d’intégration du projet avec JUnit 5.',
        ],
      },
    ],
  },
  {
    slug: 'pianolearn',
    name: 'PianoLearn',
    headline: ['PianoLearn', 'Apprendre le piano avec un clavier relié à son téléphone'],
    title: 'PianoLearn',
    summary:
      'J’ai créé une application Android pour travailler mes morceaux sur mon Yamaha P-145. Elle reconnaît les notes que je joue et m’aide à reprendre les passages difficiles.',
    tagline:
      'Quand je branche mon piano numérique à mon téléphone en USB, PianoLearn suit ce que je joue. Je peux ralentir un morceau, travailler chaque main séparément ou attendre de jouer la bonne note pour avancer.',
    context: 'Projet personnel',
    period: '2026',
    role: 'Conception et développement de l’application Android',
    stack: ['React Native', 'Expo', 'TypeScript', 'Kotlin (module natif)', 'Python', 'Gemini'],
    links: [],
    image: {
      src: '/images/pianolearn-lecteur.webp',
      alt: 'Le lecteur de PianoLearn sur « Lettre à Élise » : partition en haut, notes qui défilent vers le clavier et réglages pour travailler chaque main séparément.',
      width: 640,
      height: 1360,
      kind: 'phone',
    },
    sections: [
      {
        heading: 'Comment je travaille un morceau',
        blocks: [
          'J’ouvre un fichier MIDI et je suis la partition ou les notes qui défilent à l’écran. Quand un passage me pose problème, je peux le répéter en boucle et régler le tempo entre 25 et 150 % de sa valeur d’origine.',
          'En jeu libre, l’application affiche les notes et les accords que je joue. J’ai aussi préparé quatorze modules de cours avec des exercices au clavier et des révisions espacées, de la lecture des notes aux rythmes avancés.',
        ],
      },
      {
        heading: 'Synchroniser le son et la partition',
        blocks: [
          'Si la partition avance avec un léger retard sur le son, il devient difficile de suivre le morceau. Pour synchroniser le son et la partition, j’ai développé un séquenceur audio en Kotlin. Il joue les notes et indique à l’interface où placer le curseur.',
          'Le code JavaScript gère les boucles, le score et le mode qui attend la bonne note. Pour l’aperçu web et les tests, je maintiens une version du séquenceur en TypeScript qui doit se comporter comme la version Android.',
          'Comme Expo Go ne prend pas en charge mon module natif, je compile l’application Android au format APK avec le service de compilation d’Expo.',
        ],
      },
      {
        heading: 'Transcrire un enregistrement de piano',
        blocks: [
          'Je peux aussi importer un enregistrement audio. Sur mon réseau local, un serveur installé sur mon Raspberry Pi le transcrit en notes en quelques secondes grâce à Basic Pitch, un modèle open source de Spotify.',
          'J’ai intégré un assistant Gemini qui répond aux questions de théorie musicale et cherche des fichiers MIDI. Pour simplifier un morceau, il peut isoler la mélodie, puis ajouter progressivement la basse et une seconde voix. La clé d’API de chaque utilisateur reste sur son téléphone.',
        ],
      },
    ],
  },
  {
    slug: 'jobradar',
    name: 'JobRadar',
    headline: ['JobRadar', 'Un outil pour trier les offres et suivre mes candidatures'],
    illustration: 'jobradar',
    title: 'JobRadar',
    summary:
      'JobRadar regroupe les offres de plusieurs sites, élimine les doublons et me prévient quand une annonce correspond à mon profil.',
    tagline:
      'J’ai développé JobRadar pour suivre ma recherche d’emploi au même endroit. Je peux comparer les offres, voir pourquoi elles correspondent à mon profil et suivre mes candidatures.',
    context: 'Projet personnel',
    period: '2026',
    role: 'Conception, développement et hébergement',
    stack: [
      'Java 21',
      'Spring Boot 3.4',
      'Hibernate',
      'PostgreSQL',
      'Flyway',
      'React',
      'TypeScript',
      'TanStack Query',
      'Testcontainers',
      'Docker Compose',
    ],
    links: [],
    sections: [
      {
        heading: 'Repérer les annonces publiées sur plusieurs sites',
        blocks: [
          'En cherchant un CDI, je retrouvais souvent la même annonce sur plusieurs sites. JobRadar consulte régulièrement les API de France Travail, Adzuna et Jooble. Pour repérer les doublons, il compare le nom de l’entreprise et l’intitulé du poste en ignorant les accents, les formes juridiques et les mentions « H/F ».',
        ],
      },
      {
        heading: 'Classer les offres en deux étapes',
        blocks: [
          'Pour limiter le coût de l’analyse, j’ai mis en place un premier tri par mots-clés. Un terme présent dans le titre compte double et les postes qui demandent trop d’expérience sont moins bien classés. Un modèle de langage analyse ensuite les offres les plus pertinentes par lots de dix.',
          'Pour chaque offre, le modèle résume le poste et justifie sa note en indiquant les points qui correspondent à mon profil et les écarts. Avec un quota de vingt requêtes par jour, je peux traiter jusqu’à deux cents annonces. Les autres attendent le prochain passage.',
          'Comme chez Takima, je peux choisir entre Gemini, OpenRouter et OpenAI en modifiant la configuration. JobRadar vérifie le format des réponses et espace les nouvelles tentatives si le service est saturé.',
        ],
      },
      {
        heading: 'Continuer la collecte en cas de panne',
        blocks: [
          'J’ai isolé les connecteurs pour que la collecte continue si un site est indisponible ou si sa clé d’API manque. Pour les tests, je simule les réponses des sites d’emploi et j’utilise Testcontainers pour démarrer une base PostgreSQL.',
          'Quand une annonce obtient une bonne note, je reçois sur mon téléphone une notification avec un lien direct vers l’offre. J’utilise le même service, ntfy, pour être averti des messages envoyés depuis ce portfolio.',
        ],
      },
    ],
  },
  {
    slug: 'dokkan-boss',
    name: 'Dokkan Boss',
    headline: ['Dokkan Boss', 'Une application qui lit l’écran et calcule à ma place'],
    title: 'Dokkan Boss',
    summary:
      'Dans Dokkan Battle, il faut prévoir les dégâts des boss. J’ai créé une application Android qui reconnaît le combat affiché et fait le calcul à ma place.',
    tagline:
      'Dokkan Battle est un jeu mobile où il faut choisir quel personnage encaissera les attaques du boss. Une bulle posée sur le jeu lit l’écran, reconnaît le combat et estime les dégâts que chaque personnage va recevoir.',
    context: 'Projet personnel',
    period: '2026',
    role: 'Conception et développement de l’application Android et de la mise à jour des données',
    stack: ['Java', 'Android', 'ML Kit', 'JavaScript', 'Python', 'SQLite'],
    links: [],
    image: {
      src: '/images/bureau/dokkan-boss-combat.webp',
      alt: 'Un combat de Dokkan Battle. En haut à gauche, la bulle de Dokkan Boss affiche la phase, la vie du boss et la puissance de ses attaques.',
      width: 780,
      height: 1734,
      kind: 'phone',
      closeup: true,
    },
    sections: [
      {
        heading: 'Pourquoi je l’ai créée',
        blocks: [
          'Pour savoir si un personnage survivra à une attaque, il faut trouver les statistiques du boss, puis faire le calcul. Et il faut recommencer dès que la situation change.',
          'J’aime automatiser ce qui se répète. Les informations utiles étaient déjà à l’écran ou en ligne, j’ai donc confié la lecture et le calcul à une application.',
        ],
      },
      {
        heading: 'Reconnaître le combat à l’écran',
        blocks: [
          'L’application capture l’écran avec mon accord et en extrait le texte avec ML Kit, directement sur le téléphone. Aucune image n’est envoyée à un serveur.',
          'La lecture n’est jamais parfaite : une lettre manque ou un mot est coupé. Pour retrouver le bon combat, je compare les mots lus aux noms connus et je donne plus de poids aux mots rares, car un mot présent partout n’aide pas à choisir.',
          'La vie du boss n’est pas écrite en chiffres. Je la mesure à partir des couleurs de sa barre.',
        ],
      },
      {
        heading: 'Calculer les dégâts',
        blocks: [
          'Quand j’ouvre la fiche d’un personnage pendant un combat, l’application l’identifie, lit sa défense et affiche ce qu’il va recevoir. Le calcul tient compte des types, des réductions de dégâts et des bonus qui dépendent du tour ou des coups déjà encaissés.',
          'Le résultat reste une estimation, à environ 3 % près. Quand l’application hésite entre plusieurs combats, elle préfère ne rien afficher plutôt que de montrer les chiffres d’un autre boss.',
        ],
      },
      {
        heading: 'Garder les données à jour',
        blocks: [
          'Chaque nuit, un script Python lancé sur mon Raspberry Pi récupère les nouveaux boss et les personnages à partir de données publiées par la communauté des joueurs.',
          'L’application compare ensuite l’empreinte de chaque fichier et ne télécharge que ceux qui ont changé. Si un fichier arrive abîmé, elle garde les données précédentes.',
          'Je l’utilise pour moi et je ne la distribue pas. Elle n’a aucun lien avec l’éditeur du jeu, et les images du jeu appartiennent à leurs ayants droit.',
        ],
      },
    ],
  },
  {
    slug: 'portfolio',
    name: 'Ce portfolio',
    headline: ['Mon portfolio', 'Un bureau interactif en 3D hébergé sur Raspberry Pi'],
    illustration: 'portfolio',
    title: 'Ce portfolio',
    summary:
      'J’ai créé un bureau interactif en 3D pour présenter mes projets. Les fiches restent accessibles même si le navigateur ne peut pas afficher la scène.',
    tagline:
      'J’ai développé ce portfolio avec React et Spring Boot, les technologies que j’utilisais chez Takima. Je l’héberge chez moi sur un Raspberry Pi 5.',
    context: 'Projet personnel',
    period: 'octobre 2026',
    role: 'Conception, développement et hébergement',
    stack: [
      'Java 25',
      'Spring Boot 3.5',
      'Spring Security',
      'Hibernate',
      'PostgreSQL',
      'Flyway',
      'React',
      'TypeScript',
      'TanStack Query',
      'Vite',
      'nginx',
      'Testcontainers',
    ],
    links: [{ label: 'Code source', href: 'https://github.com/Julien94k/portfolio' }],
    sections: [
      {
        heading: 'Afficher les projets même si l’API est indisponible',
        blocks: [
          'Le contenu de mes pages change peu entre deux visites. J’ai donc choisi de générer les pages à chaque nouvelle version du site.',
          'React génère les pages HTML à partir du contenu du projet. Vous pouvez ainsi lire mon parcours avant la fin du chargement du JavaScript, même si l’API est indisponible.',
          'J’utilise l’API Spring Boot pour recevoir et consulter les messages du formulaire de contact et afficher les mesures du Raspberry Pi sur la page d’accueil.',
        ],
      },
      {
        heading: 'Limiter les messages indésirables',
        blocks: [
          'Le formulaire permet de me contacter sans publier mon adresse e-mail. Pour limiter les envois automatisés, j’ai combiné un plafond par visiteur, une limite quotidienne et des contrôles sur le temps de saisie et le remplissage d’un champ invisible.',
          'À chaque message, je reçois sur mon téléphone une notification ntfy qui contient uniquement un lien vers mon espace d’administration. Les messages sont automatiquement supprimés au bout d’un an.',
        ],
      },
      {
        heading: 'Protéger l’accès aux messages',
        blocks: [
          'J’ai configuré Spring Security pour bloquer par défaut les routes de l’API. L’espace d’administration exige une authentification à chaque requête et le mot de passe est haché avec BCrypt.',
          'Comme chez Takima, j’ai écrit des tests pour chaque règle d’accès. Ils couvrent notamment les identifiants absents ou incorrects et les tentatives de modification du statut d’un message depuis le formulaire public. Les tests d’intégration utilisent PostgreSQL avec Testcontainers.',
          'Seul nginx est accessible depuis l’extérieur. J’ai aussi configuré une politique de sécurité qui limite le chargement des ressources à celles du site, y compris les polices.',
        ],
      },
      {
        heading: 'Charger la scène 3D à la première interaction',
        blocks: [
          'J’ai modélisé mon bureau avec three.js. Chaque objet permet de découvrir un projet et l’éclairage varie selon l’heure à Paris. Sur téléphone, la fiche du projet s’ouvre sous le bureau.',
          'La scène 3D est la partie du site la plus lourde à télécharger. L’accueil affiche d’abord une image fixe avec des étiquettes interactives. Dès que vous bougez la souris, faites défiler la page ou touchez l’écran, le navigateur charge three.js et remplace progressivement l’image par la scène. Si WebGL est indisponible, les étiquettes restent utilisables.',
        ],
      },
      {
        heading: 'Présenter les projets et leur hébergement',
        blocks: [
          'Pour montrer mes applications, j’ai intégré des captures dans des cadres de navigateur ou de téléphone dessinés en CSS. Pour Tima, j’ai préféré illustrer le fonctionnement de la saisie automatique avec un schéma afin de préserver la confidentialité des données.',
          'Vous pouvez aussi consulter la température, la charge et la durée de fonctionnement du Raspberry Pi qui héberge ce site. L’API lit ces données directement dans les fichiers système de Linux.',
        ],
      },
    ],
  },
]

export function findProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug)
}

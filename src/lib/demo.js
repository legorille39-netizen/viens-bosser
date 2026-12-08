import { addDays, dateKey, uid, DAY_MS } from './utils'

function card(chapter, subject, front, back, overrides = {}) {
  return {
    id: uid('card'),
    dedupeKey: `demo_${chapter.id}_${front.slice(0, 24)}`,
    chapterId: chapter.id,
    subjectId: subject.id,
    chapterTitle: chapter.title,
    subjectName: subject.name,
    front,
    back,
    origin: 'demo',
    createdAt: Date.now() - 8 * DAY_MS,
    dueDate: Date.now() - 60 * 1000,
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    totalReviews: 0,
    lapses: 0,
    suspended: false,
    ...overrides,
  }
}

function makeCards(chapter, subject, entries) {
  const list = entries.map(([front, back, overrides]) => card(chapter, subject, front, back, overrides))
  return list
}

function activity(type, daysAgo, extra = {}) {
  const date = addDays(new Date(), -daysAgo)
  date.setHours(18, 30, 0, 0)
  return {
    id: uid('activity'),
    type,
    createdAt: date.getTime(),
    dateKey: dateKey(date),
    ...extra,
  }
}

export function buildDemoData() {
  const now = Date.now()
  const subjectCognition = {
    id: uid('subj'),
    name: 'Sciences cognitives',
    color: '#8b5cf6',
    icon: 'Brain',
    createdAt: now - 12 * DAY_MS,
    examDate: dateKey(addDays(new Date(), 8)),
    examPredictions: [
      {
        id: 'demo_pred_1',
        question: 'Expliquez la différence entre encodage, stockage et récupération, puis montrez pourquoi un bon encodage facilite la récupération.',
        probability: 88,
        type: 'Question de cours',
        corrige:
          'L’encodage transforme l’information en trace mémorielle, le stockage la conserve, la récupération la ramène à la conscience. Un encodage profond (sens, liens, exemples, images) crée plus d’indices de récupération : le contexte, les relations et les exemples servent de points d’entrée. À l’inverse, un encodage superficiel ne laisse que des indices fragiles. Une bonne réponse doit définir les trois étapes, expliquer le rôle des indices et donner un exemple concret (relire passivement vs expliquer avec ses mots).',
        conseils: 'Structure en trois temps : définir, relier, illustrer. N’oublie pas le rôle des indices de récupération.',
        chapterTitle: 'La mémoire et l’apprentissage',
      },
      {
        id: 'demo_pred_2',
        question: 'Pourquoi la répétition espacée est-elle plus efficace que le bachotage de dernière minute ?',
        probability: 82,
        type: 'Analyse',
        corrige:
          'Le bachotage produit une sensation de familiarité et une performance immédiate, mais la trace s’efface vite. La répétition espacée oblige à récupérer l’information après un délai : cet effort de récupération renforce la trace et diversifie les contextes d’accès. Elle exploite l’effet de test et lutte contre la courbe de l’oubli. Il faut citer Ebbinghaus, l’effet d’espacement et donner un calendrier concret (J1, J3, J7).',
        conseils: 'Compare les deux méthodes sur la rétention à long terme, pas sur la sensation d’apprendre.',
        chapterTitle: 'La mémoire et l’apprentissage',
      },
      {
        id: 'demo_pred_3',
        question: 'Un étudiant relit son cours trois fois et se sent prêt. Pourtant, il échoue au contrôle. Analysez cette situation avec la notion d’illusion de maîtrise.',
        probability: 76,
        type: 'Cas pratique',
        corrige:
          'La relecture rend le texte familier, et cette familiarité est confondue avec la maîtrise. Or la performance dépend de la capacité à récupérer sans support. L’étudiant devrait tester sa mémoire, expliquer, résoudre des exercices et espacer les rappels. Le correcteur attend : définition de l’illusion, distinction familiarité / récupération, limites de la relecture, remédiations concrètes.',
        conseils: 'Nomme le biais, explique le mécanisme, puis propose une méthode de remédiation.',
        chapterTitle: 'La mémoire et l’apprentissage',
      },
      {
        id: 'demo_pred_4',
        question: 'Comment l’alternance des matières (interleaving) et le sommeil améliorent-ils la consolidation ?',
        probability: 69,
        type: 'Synthèse',
        corrige:
          'L’interleaving oblige à choisir la bonne stratégie à chaque essai, ce qui développe la discrimination et la flexibilité. Les erreurs produisent des corrections utiles. Le sommeil, notamment les phases profondes et paradoxales, consolide les traces et favorise leur intégration. Les deux leviers agissent sur la qualité des représentations et sur leur accès ultérieur. Une bonne réponse relie pratique de récupération, variété des contextes, consolidation et planification réaliste.',
        conseils: 'Relie les deux mécanismes à la consolidation : ce n’est pas seulement « mieux dormir ».',
        chapterTitle: 'L’attention et la concentration',
      },
    ],
    examPredictionsAt: now - 2 * DAY_MS,
  }

  const subjectDroit = {
    id: uid('subj'),
    name: 'Droit du travail',
    color: '#f472b6',
    icon: 'Scale',
    createdAt: now - 9 * DAY_MS,
    examDate: dateKey(addDays(new Date(), 15)),
    examPredictions: [],
    examPredictionsAt: null,
  }

  const chapterMemory = {
    id: uid('chap'),
    subjectId: subjectCognition.id,
    title: 'La mémoire et l’apprentissage',
    summary:
      'Comprendre comment la mémoire encode, stocke et récupère l’information, et appliquer les techniques prouvées : récupération active, espacement, interleaving et sommeil.',
    estimatedMinutes: 35,
    lessonDone: true,
    lessonCompletedAt: now - 4 * DAY_MS,
    qcmStats: { attempts: 2, bestScore: 75, lastScore: 63, lastAttemptAt: now - 2 * DAY_MS },
    createdAt: now - 8 * DAY_MS,
    generatedAt: now - 8 * DAY_MS,
    sourceType: 'demo',
    sourceName: 'demo-memoire.pdf',
    examPredictions: [],
    examPredictionsAt: null,
    examTips: [
      'Transforme chaque titre en question avant de réviser.',
      'Programme trois rappels espacés plutôt que trois relectures.',
      'Explique un concept à voix haute sans regarder tes notes.',
      'Dors au moins 7 heures après une séance importante.',
      'Alterne les chapitres pour apprendre à choisir la bonne méthode.',
    ],
    lesson: [
      {
        id: 'mem_1',
        title: 'La mémoire reconstruit, elle n’enregistre pas',
        content:
          'On imagine souvent la mémoire comme une caméra. En réalité, elle reconstruit un souvenir à partir d’indices. Quand tu récupères une information, tu ne la relis pas : tu la reconstruis avec ce que tu sais déjà, le contexte et l’émotion.\n\nCette reconstruction explique deux choses. D’abord, nos souvenirs peuvent se déformer sans mauvaise foi. Ensuite, plus tu crées de liens entre une information et tes connaissances, plus tu multiplies les chemins d’accès. Un cours appris « par cœur » sans compréhension n’a qu’une seule porte d’entrée. Un cours compris en a dix.\n\nConséquence pratique : ne demande pas seulement « est-ce que j’ai déjà lu ça ? », mais « est-ce que je peux le retrouver sans le texte ? ». C’est cette seconde question qui prépare vraiment un examen.',
        keyPoint: 'La mémoire est reconstructive : récupérer sans support est plus utile que relire.',
        miniQuestion: {
          question: 'Pourquoi relire un cours ne suffit-il pas à garantir qu’on le connaît ?',
          choices: [
            'Parce que relire fatigue les yeux',
            'Parce que la familiarité ressentie n’est pas la même chose que la capacité à récupérer',
            'Parce que le cours est toujours mal écrit',
            'Parce que la mémoire enregistre tout parfaitement',
          ],
          answerIndex: 1,
          explanation:
            'Relire crée une impression de familiarité. La maîtrise se mesure à la récupération autonome, pas au confort ressenti pendant la lecture.',
        },
      },
      {
        id: 'mem_2',
        title: 'Trois systèmes qui travaillent ensemble',
        content:
          'La mémoire sensorielle conserve pendant quelques instants une trace brute (image, son). La mémoire de travail traite une petite quantité d’informations à la fois : on retient souvent environ 4 à 7 éléments selon la tâche et les regroupements. Enfin, la mémoire à long terme stocke des connaissances pendant des heures ou des années.\n\nLe passage vers le long terme n’est pas automatique. Il dépend de ce qu’on fait de l’information : la comprendre, la relier, la réutiliser. Si la mémoire de travail est saturée (notifications, musique avec paroles, stress), l’encodage devient fragile.\n\nEn révision, cela donne un principe simple : une seule tâche à la fois. Ferme les onglets inutiles, pose ton téléphone de côté et transforme les informations en unités plus riches (un schéma, un exemple, une histoire).',
        keyPoint: 'La mémoire de travail est limitée : libère-la pour mieux encoder.',
        miniQuestion: {
          question: 'Quelle est la meilleure façon de ne pas saturer sa mémoire de travail pendant une révision ?',
          choices: [
            'Ouvrir plusieurs cours en même temps',
            'Regarder une vidéo pendant une visio',
            'Ne travailler que sur une tâche claire et regrouper les informations',
            'Relire tout le semestre en une heure',
          ],
          answerIndex: 2,
          explanation:
            'Une tâche à la fois et des regroupements réduisent la charge. Le multitâche entretient une illusion d’efficacité.',
        },
      },
      {
        id: 'mem_3',
        title: 'Encoder profondément pour se souvenir longtemps',
        content:
          'Un encodage profond ne consiste pas à souligner davantage. Il consiste à traiter le sens : reformuler, trouver des exemples, répondre à « pourquoi ? », relier à une connaissance personnelle. La répétition en profondeur (dite « élaborative ») ajoute des indices de récupération.\n\nLe double codage renforce encore ce processus : associer une idée à une image ou à un schéma crée deux canaux de représentation. Tu peux par exemple dessiner une courbe de l’oubli et raconter à voix haute ce qu’elle montre.\n\nÀ éviter : le surlignage passif et les résumés copiés mot pour mot. Un bon test : ferme la page et dessine le concept de mémoire. Ce que tu ajoutes fois suivante, ce sont précisément les liens manquants.',
        keyPoint: 'Profondeur = sens + exemples + liens. Une image double souvent l’ancrage.',
        miniQuestion: {
          question: 'Quel comportement correspond le mieux à un encodage profond ?',
          choices: [
            'Colorier toutes les phrases du cours',
            'Recopier le cours sans réfléchir',
            'Donner un exemple et relier la notion à une autre',
            'Lire la page en diagonale',
          ],
          answerIndex: 2,
          explanation:
            'Le traitement du sens et les liens créent des indices de récupération durables. La couleur seule ne garantit rien.',
        },
      },
      {
        id: 'mem_4',
        title: 'L’oubli n’est pas ton ennemi',
        content:
          'La courbe de l’oubli, décrite par Ebbinghaus, montre qu’une information nouvelle s’efface rapidement sans rappel. Ce n’est pas une fatalité : les rappels espacés déplacent la courbe vers le bas, puis la stabilisent.\n\nLa répétition espacée consiste à réviser juste avant d’oublier, avec des intervalles croissants : par exemple J1, J3, J7, J15. Chaque récupération réussie rend la suivante plus facile. Une erreur n’est pas un échec : elle signale précisément où ton indice est faible, à condition de recevoir la correction.\n\nChoisis des créneaux courts et réguliers plutôt qu’une nuit blanche. Les rappels espacés sont exigeants à court terme, mais c’est cette difficulté contrôlée qui produit la rétention à long terme.',
        keyPoint: 'Réviser à intervalles croissants transforme l’oubli en signal utile.',
        miniQuestion: {
          question: 'Quel rythme illustre le mieux la répétition espacée ?',
          choices: ['Un seul bachotage la veille', 'J1, J3, J7 puis J15', 'Cinq relectures d’affilée', 'Relire uniquement quand on a envie'],
          answerIndex: 1,
          explanation:
            'Les intervalles croissants obligent à récupérer après un délai, ce qui renforce la trace à long terme.',
        },
      },
      {
        id: 'mem_5',
        title: 'Récupérer activement : le test bat la relecture',
        content:
          'L’effet de test est l’un des résultats les plus solides de la psychologie cognitive : se tester améliore davantage la mémoire que relire, même si on échoue. L’effort de récupération renforce la trace et révèle les manques avant l’examen.\n\nUtilise des questions fermées (flashcards, QCM) pour vérifier, puis des questions ouvertes pour expliquer : « Qu’est-ce que la consolidation ? Pourquoi le sommeil compte-t-il ? ». Le fait de générer une réponse (même imparfaite) est plus actif que de la reconnaître dans un texte.\n\nLes erreurs doivent être corrigées rapidement. Garde une trace des questions ratées et reviens dessus le lendemain : c’est là que se trouve ton plus fort potentiel de progression.',
        keyPoint: 'Se tester, c’est réviser. Corrige vite, puis reteste après un délai.',
        miniQuestion: {
          question: 'Que dit l’effet de test ?',
          choices: [
            'Relire trois fois est toujours supérieur',
            'S’auto-évaluer améliore la rétention, même avec des erreurs',
            'Les examens n’ont aucun intérêt pédagogique',
            'Il faut éviter toutes les erreurs',
          ],
          answerIndex: 1,
          explanation:
            'L’effort de récupération consolide la mémoire. Les erreurs corrigées deviennent des points d’apprentissage.',
        },
      },
      {
        id: 'mem_6',
        title: 'Alterner, dormir, ajuster',
        content:
          'L’interleaving consiste à alterner des types de problèmes ou de chapitres plutôt qu’à tout faire en bloc. Cela paraît plus difficile, mais force le cerveau à choisir la bonne stratégie. Cette difficulté est « désirable » : elle prépare mieux à un examen où les questions arrivent sans étiquette.\n\nLe sommeil n’est pas du temps perdu. Il consolide les traces, stabilise les apprentissages et aide à réguler l’attention. Une séance de récupération active suivie d’une nuit suffisante est souvent plus efficace qu’une nuit blanche.\n\nEnfin, méfie-toi de l’illusion de maîtrise : un cours familier peut sembler su. Planifie des rappels, alterne, teste et note tes scores. Une progression mesurée vaut mieux qu’un sentiment vague de « l’avoir déjà lu ».',
        keyPoint: 'Alterne les chapitres, dors suffisamment et mesure tes progrès avec des tests.',
        miniQuestion: {
          question: 'Pourquoi l’interleaving améliore-t-il l’apprentissage, malgré une sensation de difficulté ?',
          choices: [
            'Parce qu’il permet de tout faire en une seule fois',
            'Parce qu’il supprime les erreurs',
            'Parce qu’il entraîne à choisir la bonne stratégie dans des contextes variés',
            'Parce qu’il remplace le sommeil',
          ],
          answerIndex: 2,
          explanation:
            'La difficulté d’avoir à discriminer et choisir renforce la flexibilité et la préparation à l’examen.',
        },
      },
    ],
    qcm: [
      {
        question: 'Quelle pratique renforce le plus durablement la mémoire ?',
        choices: ['Relire le cours trois fois', 'Se tester à intervalles espacés', 'Surligner tout le document', 'Écouter le cours en dormant'],
        answerIndex: 1,
        explanation:
          'La répétition espacée combine deux leviers : l’effort de récupération et le délai entre les rappels.',
      },
      {
        question: 'La mémoire de travail est caractérisée par :',
        choices: ['Une capacité illimitée', 'Une durée de plusieurs années', 'Une capacité limitée et un traitement à court terme', 'L’absence de lien avec l’attention'],
        answerIndex: 2,
        explanation: 'Elle traite un petit nombre d’éléments pendant quelques secondes et dépend fortement de l’attention.',
      },
      {
        question: 'Que montre la courbe de l’oubli d’Ebbinghaus ?',
        choices: [
          'On oublie tout immédiatement',
          'L’oubli est rapide au début puis ralentit avec les rappels',
          'La mémoire est parfaite après une lecture',
          'Le sommeil empêche tout apprentissage',
        ],
        answerIndex: 1,
        explanation: 'Sans rappel, la perte est rapide ; les rappels espacés stabilisent la trace.',
      },
      {
        question: 'Un exemple d’encodage profond est :',
        choices: [
          'Recopier mot pour mot',
          'Relire en écoutant des paroles',
          'Expliquer la notion avec ses mots et un exemple',
          'Changer la couleur du titre',
        ],
        answerIndex: 2,
        explanation: 'Le traitement sémantique et les liens créent des indices de récupération.',
      },
      {
        question: 'L’interleaving consiste à :',
        choices: [
          'Réviser uniquement la veille',
          'Alterner les chapitres et types d’exercices',
          'Écrire sans lever les yeux',
          'Ne faire que des QCM faciles',
        ],
        answerIndex: 1,
        explanation: 'Alterner force la discrimination et la sélection de stratégies, ce qui aide en examen.',
      },
      {
        question: 'Quel est le rôle principal du sommeil dans l’apprentissage ?',
        choices: [
          'Il remplace la révision',
          'Il efface toutes les traces',
          'Il consolide et stabilise les apprentissages',
          'Il n’a aucun effet cognitif',
        ],
        answerIndex: 2,
        explanation: 'Le sommeil consolide les traces et soutient l’attention et la récupération.',
      },
      {
        question: 'L’illusion de maîtrise est le risque de :',
        choices: [
          'Confondre familiarité et capacité à restituer',
          'Trop s’entraîner',
          'Dormir trop longtemps',
          'Apprendre plusieurs langues',
        ],
        answerIndex: 0,
        explanation: 'La familiarité avec un texte peut faire croire qu’on le possède, alors qu’on ne peut pas le récupérer.',
      },
      {
        question: 'Quel plan de révision est le plus aligné avec la science de la mémoire ?',
        choices: [
          'Tout relire la veille au soir',
          'Trois rappels actifs répartis dans la semaine et une bonne nuit',
          'Écouter le cours une seule fois',
          'Ne réviser que les parties déjà faciles',
        ],
        answerIndex: 1,
        explanation: 'Espacement, test actif et sommeil constituent une combinaison robuste et réaliste.',
      },
    ],
    mindmap: {
      title: 'Mémoire & apprentissage',
      branches: [
        { title: 'Encodage', children: ['Traitement profond', 'Exemples concrets', 'Double codage', 'Liens avec le connu'] },
        { title: 'Stockage', children: ['Mémoire sensorielle', 'Mémoire de travail', 'Long terme', 'Consolidation'] },
        { title: 'Récupération', children: ['Indices', 'Effort actif', 'Effet de test', 'Correction immédiate'] },
        { title: 'Techniques', children: ['Répétition espacée', 'Interleaving', 'Feynman', 'Sommeil'] },
        { title: 'Pièges', children: ['Illusion de maîtrise', 'Multitâche', 'Bachotage', 'Surlignage passif'] },
      ],
    },
    podcast: {
      title: 'Podcast — Ta mémoire peut devenir ton alliée',
      estimatedMinutes: 3,
      script:
        'Salut, bienvenue dans ta capsule Viens bosser. Aujourd’hui, on parle de cette question qui inquiète tout le monde : comment retenir vraiment ce qu’on révise ?\n\nPremière idée à déconstruire : la mémoire n’est pas une caméra. Elle ne conserve pas une copie parfaite de ton cours. Elle reconstruit. Et pour reconstruire, elle a besoin d’indices. Plus tu relies une notion à des exemples, à des images, à ce que tu sais déjà, plus tu crées de portes d’entrée. C’est ce qu’on appelle un encodage profond. À l’inverse, relire en soulignant tout donne une impression agréable, mais laisse peu d’indices.\n\nDeuxième idée : ton cerveau n’aime pas la surcharge. La mémoire de travail ne traite que quelques éléments à la fois. Alors ferme les notifications, une tâche, un écran. Et regroupe les informations : au lieu de retenir quinze détails isolés, retiens trois grandes idées auxquelles tu rattaches les détails.\n\nTroisième idée, la plus puissante : se tester, ce n’est pas seulement vérifier. C’est réviser. Chaque fois que tu essaies de récupérer une réponse sans regarder, tu renforces la trace, même si tu te trompes. La correction qui suit ton erreur est une occasion en or. C’est pour ça que tes flashcards et tes QCM ne sont pas des gadgets : ce sont des séances d’entraînement.\n\nMais il y a un piège : l’oubli. Ta mémoire perd vite les informations nouvelles. La solution n’est pas de tout réviser le même jour. Tu revois à J1, puis à J3, puis à J7, à J15. Des rappels courts, espacés, justes avant d’oublier. Les intervalles croissants transforment ton oubli en signal : ah, cette carte est due, je la reprends.\n\nEt n’oublie pas de varier. Alterner les chapitres, c’est plus difficile sur le moment, mais ça t’entraîne à choisir la bonne méthode quand la question arrive sans étiquette, exactement comme en examen. On appelle ça l’interleaving.\n\nEnfin, dors. Le sommeil consolide. Une séance active suivie d’une vraie nuit vaut mieux qu’une nuit blanche à relire. Ton plan pour aujourd’hui est simple : une courte récupération active, quelques cartes dues, une explication à voix haute, puis tu fermes et tu dors.\n\nTu n’as pas besoin d’être parfait. Tu as besoin de revenir. À la prochaine, et n’oublie pas : viens bosser !',
    },
    fiches: [
      {
        title: 'Les 3 étapes de la mémoire',
        content:
          'Encodage : transformer l’information en trace, idéalement avec du sens et des liens. Stockage : conserver cette trace, avec l’aide du sommeil et de la consolidation. Récupération : la retrouver grâce à des indices. Tester la récupération est le meilleur moyen de savoir si l’apprentissage tient.',
      },
      {
        title: 'Espacement en 3 lignes',
        content:
          'Des rappels courts, répétés à intervalles croissants (J1, J3, J7, J15), battent un bachotage. L’effort de récupération après un délai est le mécanisme actif. Une carte « à revoir » n’est pas une punition : c’est le bon moment pour consolider.',
      },
      {
        title: 'Le test effect',
        content:
          'Se tester améliore la mémoire davantage que relire. L’erreur corrigée est utile. Alterne flashcards, QCM et explication orale, puis reviens sur les erreurs le lendemain. La familiarité d’un cours n’est pas une preuve de maîtrise.',
      },
      {
        title: 'À faire ce soir',
        content:
          'Choisis trois notions, ferme le cours, explique-les à voix haute, puis vérifie. Note les manques dans tes cartes. Termine par une nuit suffisante : la consolidation continue pendant le sommeil.',
      },
    ],
    exercises: [
      {
        id: 'demo_exo_1',
        title: 'Diagnostic d’une méthode',
        enonce:
          'Léa relit son cours de droit trois fois la veille, surligne 80 % du texte et se sent confiante. Le lendemain, elle doit expliquer la notion sans support et bloque. Identifie les biais en jeu et propose un plan de révision en trois étapes.',
        indice: 'Pense à la distinction familiarité / récupération, puis à l’espacement des rappels.',
        corrige:
          'Léa confond familiarité et maîtrise (illusion de maîtrise) et utilise un encodage superficiel. La relecture n’entraîne pas la récupération autonome. Plan : (1) reformuler et produire une fiche de questions ; (2) se tester à J0 puis espacer J1, J3, J7 en corrigeant immédiatement ; (3) varier les formats et dormir suffisamment. On peut ajouter une explication Feynman pour vérifier la compréhension.',
      },
      {
        id: 'demo_exo_2',
        title: 'Construire un planning',
        enonce:
          'Un contrôle a lieu dans huit jours. Tu as six chapitres et 45 minutes par jour. Construis un planning intégrant récupération active, espacement et sommeil. Justifie chaque choix en une phrase.',
        indice: 'Commence par le plus difficile, laisse des blancs, programme des rappels et non des relectures.',
        corrige:
          'Exemple de plan : J1 à J3, 2 chapitres par jour avec 10 min de lecture active + 25 min de QCM/flashcards + 10 min de correction. J4 : mélange des chapitres et exercices. J5 : retour sur les erreurs et explication orale. J6 : simulation chronométrée. J7 : récupération des seules faiblesses + fiche de synthèse. J8 : révision légère puis sommeil. L’espacement, l’effort de récupération et les nuits régulières sont les mécanismes explicatifs.',
      },
      {
        id: 'demo_exo_3',
        title: 'Explique la courbe de l’oubli',
        enonce:
          'Un camarade affirme : « Puisque j’oublie vite, cela ne sert à rien de réviser tôt. » Réponds-lui en mobilisant la courbe de l’oubli et la répétition espacée. Tu peux proposer un schéma.',
        indice: 'Distingue la perte sans rappel et la stabilisation par les rappels.',
        corrige:
          'Sans rappel, la trace s’efface rapidement au début puis la perte ralentit. Mais chaque récupération réussie (surtout après un délai) renforce la trace et retarde l’oubli suivant. Un calendrier J1-J3-J7 exploite ce mécanisme. Réviser tôt n’est donc pas inutile : c’est précisément ce qui permet de récupérer avant la chute et de stabiliser. Le schéma doit montrer une courbe qui redescend moins après chaque rappel.',
      },
    ],
  }

  const chapterAttention = {
    id: uid('chap'),
    subjectId: subjectCognition.id,
    title: 'L’attention et la concentration',
    summary:
      'Découvrir les différents types d’attention, démonter le mythe du multitâche et mettre en place un environnement propice à la concentration profonde.',
    estimatedMinutes: 22,
    lessonDone: false,
    lessonCompletedAt: null,
    qcmStats: { attempts: 1, bestScore: 50, lastScore: 50, lastAttemptAt: now - 3 * DAY_MS },
    createdAt: now - 5 * DAY_MS,
    generatedAt: now - 5 * DAY_MS,
    sourceType: 'demo',
    sourceName: 'demo-attention.pdf',
    examPredictions: [],
    examPredictionsAt: null,
    examTips: ['Bannis les notifications pendant 25 minutes.', 'Alterne focus et vraies pauses.', 'Note les distractions au lieu de les suivre.'],
    lesson: [
      {
        id: 'att_1',
        title: 'L’attention est une ressource limitée',
        content:
          'L’attention n’est pas un projecteur infatigable. Elle sélectionne une partie des informations disponibles et laisse le reste en arrière-plan. On distingue l’attention sélective (choisir un signal), l’attention soutenue (maintenir l’effort) et l’attention divisée (faire deux tâches).\n\nCette limite n’est pas un défaut : elle protège le cerveau de la surcharge. Mais elle rend le multitâche coûteux. Quand tu passes d’une tâche à l’autre, tu paies un coût de commutation et tu laisses une partie de ton attention derrière toi.\n\nPour réviser, commence par une intention claire : « pendant 25 minutes, je réponds à ces questions », plutôt que « je vais réviser ».',
        keyPoint: 'Une intention précise et une seule tâche protègent une ressource limitée.',
        miniQuestion: {
          question: 'Que se passe-t-il quand on alterne sans cesse entre deux tâches ?',
          choices: ['On gagne en rapidité', 'On paie un coût de commutation et on perd en qualité', 'On améliore la mémoire à long terme', 'L’attention devient illimitée'],
          answerIndex: 1,
          explanation: 'Le cerveau ne fait pas vraiment deux tâches en parallèle : il alterne, avec un coût attentionnel.',
        },
      },
      {
        id: 'att_2',
        title: 'Le mythe du multitâche',
        content:
          'Faire deux choses simples ne pose pas problème (marcher et écouter). En revanche, deux tâches qui demandent le même type de ressources, comme lire et répondre à des messages, se gênent. La performance baisse et le stress monte. Il faut souvent recommencer une partie du travail.\n\nLes notifications sont particulièrement coûteuses : même une vibration non lue peut détourner l’attention. La solution n’est pas la volonté héroïque, mais l’environnement : mode avion, notifications coupées, téléphone hors de vue, un seul onglet ouvert.\n\nProgramme ensuite une vraie pause. L’attention se restaure mieux par un repos sans écran que par un défilement de vidéos.',
        keyPoint: 'Le multitâche est un mythe coûteux : change l’environnement plutôt que de compter sur ta volonté.',
        miniQuestion: {
          question: 'Quelle est la stratégie la plus efficace contre les notifications ?',
          choices: ['Les ignorer grâce à sa volonté', 'Les couper et éloigner le téléphone', 'Répondre vite pour s’en débarrasser', 'Travailler avec la musique très forte'],
          answerIndex: 1,
          explanation: 'Réduire la tentation à la source fonctionne mieux que résister en continu.',
        },
      },
      {
        id: 'att_3',
        title: 'Concentration profonde et flow',
        content:
          'La concentration profonde naît d’un objectif clair, d’un défi adapté et d’un retour immédiat. Trop facile : l’ennui. Trop difficile : l’anxiété. Entre les deux, on peut entrer dans un état de flow où le temps semble filer et l’effort devient presque agréable.\n\nPour l’atteindre en révision, découpe un chapitre en défis de 15 à 25 minutes : répondre à dix flashcards, expliquer une notion, résoudre deux exercices. À chaque fin, marque une pause et vérifie ce qui a été fait. Le visible entretient la motivation.\n\nLa fatigue est un signal. Après une longue séance, une micro-sieste ou une marche vaut souvent mieux qu’une énième relecture.',
        keyPoint: 'Un défi clair, adapté et mesurable favorise le flow ; la fatigue se gère, elle ne se force pas.',
        miniQuestion: {
          question: 'Quel est le meilleur objectif pour entrer dans un état de flow ?',
          choices: ['Je dois tout réviser ce soir', 'Pendant 20 minutes, je réponds à ces 10 questions', 'Je vais éviter de me fatiguer', 'Je lirai jusqu’à ce que je m’ennuie'],
          answerIndex: 1,
          explanation: 'Un objectif précis, calibré et limité dans le temps rend le défi atteignable et mesurable.',
        },
      },
      {
        id: 'att_4',
        title: 'Cultiver son attention au quotidien',
        content:
          'L’attention s’entraîne par la répétition de bonnes conditions. Un rituel de démarrage aide : même lieu, même heure, téléphone rangé, une intention écrite. Au bout de quelques jours, ces indices déclenchent plus facilement la concentration.\n\nQuand ton esprit s’échappe, ne te juge pas : note la distraction sur un papier, puis reviens à la tâche. Ce retour est l’exercice lui-même. La méditation de pleine conscience peut aider, mais elle ne remplace pas un environnement sain et des nuits régulières.\n\nEnfin, accepte que l’attention fluctue. Une séance imparfaite mais commencée vaut mieux qu’une séance parfaite reportée.',
        keyPoint: 'Un rituel et un retour doux à la tâche entraînent l’attention plus qu’un effort de volonté isolé.',
        miniQuestion: {
          question: 'Que faire quand on remarque que son esprit s’est échappé ?',
          choices: ['Abandonner la séance', 'Se punir puis changer de méthode', 'Noter la distraction et revenir doucement à la tâche', 'Ouvrir son téléphone pour une pause'],
          answerIndex: 2,
          explanation: 'Revenir à la tâche est l’entraînement attentionnel ; la culpabilité ne fait qu’ajouter une charge.',
        },
      },
    ],
    qcm: [
      {
        question: 'Le multitâche est surtout :',
        choices: ['Une compétence innée', 'Une alternance coûteuse entre tâches', 'Toujours bénéfique', 'Une forme de repos'],
        answerIndex: 1,
        explanation: 'Deux tâches concurrentes se gênent et provoquent un coût de commutation.',
      },
      {
        question: 'Quel environnement favorise la concentration ?',
        choices: ['Notifications activées', 'Téléphone visible', 'Objectif clair et une seule tâche', 'Plusieurs cours ouverts'],
        answerIndex: 2,
        explanation: 'La clarté de l’objectif réduit la charge et les distractions.',
      },
      {
        question: 'Une vraie pause utile est plutôt :',
        choices: ['Un défilement infini de vidéos', 'Une marche ou un repos sans écran', 'Répondre à ses messages', 'Une heure sur les réseaux'],
        answerIndex: 1,
        explanation: 'Les écrans continuent de solliciter l’attention ; une pause sans écran la restaure mieux.',
      },
      {
        question: 'Le flow apparaît quand le défi est :',
        choices: ['Trop facile', 'Trop difficile', 'Adapté au niveau et avec un retour clair', 'Sans objectif'],
        answerIndex: 2,
        explanation: 'L’équilibre entre compétence et difficulté favorise l’engagement profond.',
      },
    ],
    mindmap: {
      title: 'Attention & concentration',
      branches: [
        { title: 'Types', children: ['Sélective', 'Soutenue', 'Divisée'] },
        { title: 'Temps', children: ['25 min focus', 'Pause sans écran', 'Rituel de démarrage'] },
        { title: 'Environnement', children: ['Téléphone hors vue', 'Notifications off', 'Une tâche'] },
        { title: 'Flow', children: ['Objectif clair', 'Défi adapté', 'Feedback'] },
        { title: 'Distractions', children: ['Coût de commutation', 'Multitâche', 'Retour doux'] },
      ],
    },
    podcast: {
      title: 'Podcast — Concentre-toi sans te battre',
      estimatedMinutes: 2,
      script:
        'Bienvenue dans cette capsule sur l’attention. Tu connais la scène : tu ouvres ton cours, ton téléphone vibre, tu réponds « juste une seconde », et vingt minutes plus tard tu es encore sur une vidéo. Ce n’est pas un manque de caractère : ton attention est une ressource limitée, et les notifications sont conçues pour la capturer.\n\nLa première clé, c’est de changer l’environnement plutôt que de compter sur ta volonté. Téléphone hors de vue, notifications coupées, un seul onglet. La deuxième, c’est de définir un objectif précis : non pas « je vais réviser », mais « pendant vingt minutes, je réponds à ces dix cartes ».\n\nQuand ton esprit s’échappe, note la distraction et reviens. Ce retour est l’entraînement. Et après une séance, offre-toi une pause sans écran. Ton attention te dira merci.',
    },
    fiches: [
      {
        title: 'Le protocole 25 minutes',
        content:
          'Choisis une micro-tâche mesurable, coupe les notifications, éloigne le téléphone et travaille 25 minutes. Note les distractions sur papier. Pause de 5 minutes sans écran. Répète 2 à 3 fois, puis fais une vraie pause.',
      },
      {
        title: 'Attention : les 3 erreurs',
        content:
          'Croire que le multitâche est efficace ; compter uniquement sur sa volonté ; confondre pause et défilement. Les remèdes : environnement épuré, objectif clair, pause réparatrice.',
      },
    ],
    exercises: [
      {
        id: 'demo_exo_4',
        title: 'Audit d’environnement',
        enonce:
          'Décris ton lieu de révision actuel. Repère trois sources de distraction et propose une modification concrète pour chacune. Explique le lien avec l’attention.',
        indice: 'Pense aux notifications, au téléphone visible, aux onglets, aux bruits et à la position.',
        corrige:
          'Réponse libre mais attendue : identification précise (téléphone, notifications, bruit, plusieurs écrans), modification applicable immédiatement (mode avion, autre pièce, casque, un onglet), justifications en termes de charge attentionnelle, de coût de commutation et d’indices environnementaux.',
      },
      {
        id: 'demo_exo_5',
        title: 'Plan de flow',
        enonce:
          'Transforme l’objectif flou « réviser les sciences cognitives ce soir » en trois objectifs de flow de 20 minutes, avec un défi et un feedback mesurable.',
        indice: 'Un objectif doit préciser l’action, la durée et le critère de réussite.',
        corrige:
          'Exemple : (1) 20 min, répondre à 12 flashcards et noter les erreurs ; (2) 20 min, expliquer le test effect sans notes et vérifier les manques ; (3) 20 min, faire un QCM de 8 questions et viser 75 %. Chaque objectif a une action, une limite de temps et un feedback chiffré.',
      },
    ],
  }

  const chapterContrat = {
    id: uid('chap'),
    subjectId: subjectDroit.id,
    title: 'Le contrat de travail',
    summary:
      'Identifier les conditions de validité du contrat, distinguer CDI, CDD et période d’essai, et comprendre les clauses et les modes de rupture.',
    estimatedMinutes: 28,
    lessonDone: false,
    lessonCompletedAt: null,
    qcmStats: { attempts: 1, bestScore: 66, lastScore: 66, lastAttemptAt: now - 4 * DAY_MS },
    createdAt: now - 6 * DAY_MS,
    generatedAt: now - 6 * DAY_MS,
    sourceType: 'demo',
    sourceName: 'demo-contrat.pdf',
    examPredictions: [],
    examPredictionsAt: null,
    examTips: ['Définis avant de comparer.', 'Utilise un exemple pour chaque type de contrat.', 'Nomme la règle de droit et sa conséquence pratique.'],
    lesson: [
      {
        id: 'ctr_1',
        title: 'Qu’est-ce qu’un contrat de travail ?',
        content:
          'Le contrat de travail est un accord par lequel une personne (le salarié) s’engage à fournir une prestation de travail sous la subordination d’une autre (l’employeur), en échange d’une rémunération. La subordination est l’élément distinctif : elle se traduit par des directives, un contrôle et des sanctions possibles.\n\nLe contrat doit respecter le droit du travail et les conventions collectives. Même oral, il peut exister : l’écrit n’est pas toujours une condition de validité, mais il protège les parties et permet de prouver les termes de l’accord.\n\nPour qualifier une relation, on regarde la réalité des faits, pas seulement le titre donné au contrat. Un « contrat de prestation » peut être requalifié en contrat de travail si la subordination est établie.',
        keyPoint: 'Le critère du contrat de travail est la subordination, appréciée par les faits.',
        miniQuestion: {
          question: 'Quel est le critère distinctif du contrat de travail ?',
          choices: ['Le montant du salaire', 'La durée de la relation', 'La subordination juridique', 'La présence d’un écrit'],
          answerIndex: 2,
          explanation: 'La subordination (directives, contrôle, sanctions) distingue le salarié d’un prestataire indépendant.',
        },
      },
      {
        id: 'ctr_2',
        title: 'CDI, CDD et autres formes',
        content:
          'Le contrat à durée indéterminée (CDI) est la forme de droit commun. Il peut être rompu selon des règles protectrices. Le contrat à durée déterminée (CDD) est exceptionnel : il doit être écrit, justifié par un motif précis (remplacement, accroissement temporaire d’activité, etc.) et comporter un terme. À défaut, il peut être requalifié en CDI.\n\nIl existe aussi le contrat de travail temporaire, l’apprentissage, la professionnalisation ou le temps partiel. Chaque forme a ses règles de forme, de durée et de rupture. Pour l’examen, compare toujours : écrit obligatoire ou non, motif, durée, essai, fin du contrat.\n\nUn CDD mal rédigé ne devient pas automatiquement un CDI : c’est le juge qui prononce la requalification, avec les conséquences prévues par la loi.',
        keyPoint: 'Le CDI est la norme ; le CDD est exceptionnel, écrit et motivé.',
        miniQuestion: {
          question: 'Qu’est-ce qui caractérise le CDD ?',
          choices: [
            'Il est la forme de droit commun',
            'Il doit être écrit, motivé et limité dans le temps',
            'Il ne prévoit jamais de période d’essai',
            'Il ne peut jamais être requalifié',
          ],
          answerIndex: 1,
          explanation: 'Le CDD est un contrat d’exception : écrit, justifié par un motif et doté d’un terme.',
        },
      },
      {
        id: 'ctr_3',
        title: 'La période d’essai',
        content:
          'La période d’essai permet à l’employeur d’évaluer les compétences du salarié et à celui-ci d’apprécier le poste. Elle doit être prévue par l’écrit et respecter les durées maximales prévues par la loi ou la convention collective. Sa durée dépend de la catégorie professionnelle et du type de contrat.\n\nPendant l’essai, la rupture est plus souple, mais elle n’est pas libre pour autant : elle doit respecter un délai de prévenance et ne pas être discriminatoire. L’employeur n’a pas à motiver la rupture, sauf exceptions.\n\nLa période d’essai peut être renouvelée si le contrat ou la convention collective le prévoit. Un renouvellement non prévu est nul. Attention aux pièges : l’essai ne se confond ni avec la période d’intégration, ni avec la formation.',
        keyPoint: 'L’essai doit être prévu, limité et respecter un délai de prévenance.',
        miniQuestion: {
          question: 'Le renouvellement de la période d’essai est possible :',
          choices: [
            'Toujours, sans condition',
            'Si le contrat ou la convention collective le prévoit',
            'Uniquement après accord du salarié, même sans clause',
            'Jamais',
          ],
          answerIndex: 1,
          explanation: 'Un renouvellement suppose une clause ou une disposition conventionnelle qui l’autorise.',
        },
      },
      {
        id: 'ctr_4',
        title: 'Les clauses du contrat',
        content:
          'Certaines clauses sont classiques : rémunération, lieu de travail, durée du travail, fonctions. D’autres méritent une attention particulière. La clause de non-concurrence doit être limitée dans le temps et l’espace, justifiée par les intérêts de l’entreprise et assortie d’une contrepartie financière. La clause de mobilité doit définir une zone géographique et être mise en œuvre de bonne foi. La clause de confidentialité protège les informations sensibles.\n\nUne clause illicite est réputée non écrite. Elle ne rend pas forcément tout le contrat nul. Pour l’examen, analyse la clause à la lumière de sa justification et de l’équilibre entre les droits.\n\nUn exemple concret : une clause de non-concurrence sans contrepartie financière est en principe nulle.',
        keyPoint: 'Chaque clause doit être justifiée, limitée et proportionnée.',
        miniQuestion: {
          question: 'Quelle condition est indispensable à une clause de non-concurrence ?',
          choices: ['Une contrepartie financière', 'Un accord verbal', 'Une durée illimitée', 'L’absence de zone géographique'],
          answerIndex: 0,
          explanation: 'La contrepartie financière est l’une des conditions cumulatives de validité.',
        },
      },
      {
        id: 'ctr_5',
        title: 'La rupture du contrat',
        content:
          'La rupture du CDI obéit à des règles précises. La démission est un acte du salarié ; elle doit être claire et non équivoque. Le licenciement doit reposer sur une cause réelle et sérieuse et suivre une procédure. La rupture conventionnelle est un accord homologué qui permet une séparation amiable. La prise d’acte et la résiliation judiciaire sont des voies contentieuses aux effets différents.\n\nLe CDD se termine en principe à son terme. Une rupture anticipée n’est possible que dans les cas prévus (faute grave, accord des parties, force majeure, embauche en CDI).\n\nUne bonne réponse d’examen ne se contente pas de nommer : elle explique la procédure, les effets et les conséquences pour les parties.',
        keyPoint: 'Chaque mode de rupture a ses conditions, sa procédure et ses effets.',
        miniQuestion: {
          question: 'Quel mode de rupture repose sur un accord homologué ?',
          choices: ['La démission', 'Le licenciement pour faute', 'La rupture conventionnelle', 'Le licenciement économique'],
          answerIndex: 2,
          explanation: 'La rupture conventionnelle est un accord entre les parties, soumis à homologation.',
        },
      },
    ],
    qcm: [
      {
        question: 'Le contrat de travail se distingue notamment par :',
        choices: ['La liberté totale', 'La subordination juridique', 'L’absence de rémunération', 'La nationalité du salarié'],
        answerIndex: 1,
        explanation: 'La subordination est le critère central de qualification.',
      },
      {
        question: 'Le CDI est :',
        choices: ['Un contrat exceptionnel', 'La forme de droit commun', 'Toujours verbal', 'Réservé aux cadres'],
        answerIndex: 1,
        explanation: 'Le CDI est le contrat de référence ; le CDD est l’exception.',
      },
      {
        question: 'Une clause de non-concurrence doit notamment comporter :',
        choices: ['Une contrepartie financière', 'Une durée illimitée', 'Une interdiction mondiale', 'Aucune limite'],
        answerIndex: 0,
        explanation: 'Elle doit être limitée, justifiée et indemnisée.',
      },
      {
        question: 'La période d’essai doit être :',
        choices: ['Prévue et limitée', 'Toujours de six mois', 'Sans aucun délai de prévenance', 'Renouvelable sans clause'],
        answerIndex: 0,
        explanation: 'Elle doit être prévue, respecter les durées légales ou conventionnelles et un délai de prévenance.',
      },
      {
        question: 'La rupture conventionnelle est :',
        choices: ['Un licenciement déguisé', 'Un accord homologué entre les parties', 'Une démission automatique', 'Interdite en droit du travail'],
        answerIndex: 1,
        explanation: 'Elle repose sur un accord et une procédure d’homologation.',
      },
      {
        question: 'Un CDD doit en principe être :',
        choices: ['Écrit et motivé', 'Oral et sans terme', 'Renouvelable indéfiniment', 'Sans période d’essai possible'],
        answerIndex: 0,
        explanation: 'L’écrit et le motif sont des conditions essentielles du CDD.',
      },
    ],
    mindmap: {
      title: 'Contrat de travail',
      branches: [
        { title: 'Qualification', children: ['Subordination', 'Rémunération', 'Prestation', 'Faits'] },
        { title: 'Formes', children: ['CDI', 'CDD', 'Intérim', 'Alternance'] },
        { title: 'Essai', children: ['Prévu', 'Limité', 'Prévenance', 'Renouvellement'] },
        { title: 'Clauses', children: ['Non-concurrence', 'Mobilité', 'Confidentialité', 'Contrepartie'] },
        { title: 'Rupture', children: ['Démission', 'Licenciement', 'Rupture conventionnelle', 'Prise d’acte'] },
      ],
    },
    podcast: {
      title: 'Podcast — Le contrat de travail en clair',
      estimatedMinutes: 2,
      script:
        'Bienvenue dans cette capsule de droit du travail. Aujourd’hui, on pose les fondations du contrat de travail.\n\nPremier réflexe : ne te demande pas seulement s’il y a un salaire. Demande-toi s’il y a une subordination. Le salarié reçoit des directives, il est contrôlé, il peut être sanctionné. C’est ce lien qui distingue le contrat de travail d’une prestation indépendante. Et attention : le juge regarde les faits, pas l’étiquette du contrat.\n\nDeuxième réflexe : le CDI est la norme, le CDD est l’exception. Le CDD doit être écrit, motivé et limité dans le temps. S’il manque une condition, une requalification est possible.\n\nTroisième point : la période d’essai doit être prévue et limitée. Elle peut être renouvelée seulement si un texte le permet. Et une clause de non-concurrence sans contrepartie financière est en principe nulle.\n\nEnfin, chaque rupture a ses règles : démission, licenciement, rupture conventionnelle. À l’examen, nomme la règle, explique la procédure et donne l’effet. Tu es prêt à structurer. À la prochaine !',
    },
    fiches: [
      {
        title: 'Qualifier le contrat',
        content:
          'Trois éléments : prestation de travail, rémunération, subordination. La subordination est le critère decisif ; elle s’apprécie par les faits (directives, contrôle, sanctions). L’écrit n’est pas toujours obligatoire pour le CDI, mais il est recommandé.',
      },
      {
        title: 'CDD : les réflexes',
        content:
          'Écrit obligatoire, motif précis, terme, règles de renouvellement. Une rupture anticipée seulement dans les cas prévus. Vérifier la requalification possible en cas d’irrégularité.',
      },
      {
        title: 'Clause de non-concurrence',
        content:
          'Pour être valable : limitée dans le temps, limitée dans l’espace, justifiée par les intérêts de l’entreprise et assortie d’une contrepartie financière. À défaut, elle est réputée non écrite.',
      },
      {
        title: 'Rupture : nommer et expliquer',
        content:
          'Démission : acte clair du salarié. Licenciement : motif réel et sérieux + procédure. Rupture conventionnelle : accord homologué. Prise d’acte : initiative du salarié, effets contentieux. Chaque mode a des conditions et des conséquences précises.',
      },
    ],
    exercises: [
      {
        id: 'demo_exo_6',
        title: 'Qualification d’une situation',
        enonce:
          'Une entreprise conclut avec Léo un « contrat de prestation indépendant ». Elle lui impose des horaires, lui fournit un ordinateur et lui donne des consignes quotidiennes. Léo est payé au mois et n’a aucun autre client. Analyse la qualification de la relation.',
        indice: 'Regarde au-delà du titre : quels indices révèlent une subordination ?',
        corrige:
          'Les indices de subordination sont nombreux : horaires imposés, matériel fourni, consignes quotidiennes, paiement mensuel, dépendance économique. Peu importe le titre de « prestation indépendante » : la relation peut être requalifiée en contrat de travail. Les conséquences possibles incluent l’application du droit du travail, des cotisations et une régularisation. Il faut examiner les faits et le faisceau d’indices.',
      },
      {
        id: 'demo_exo_7',
        title: 'Clause à réviser',
        enonce:
          'Une clause de non-concurrence interdit au salarié de travailler dans le même secteur, partout dans le monde, pendant cinq ans, sans contrepartie financière. Identifie les problèmes et réécris les conditions d’une clause valable.',
        indice: 'Quatre conditions : temps, espace, intérêt légitime, contrepartie.',
        corrige:
          'La clause est excessive : absence de contrepartie, durée et espace disproportionnés. Une clause valable doit être limitée dans le temps (par exemple 12 à 24 mois selon le poste), limitée géographiquement, justifiée par la protection des intérêts de l’entreprise et assortie d’une contrepartie financière. L’appréciation reste concrète et proportionnée.',
      },
    ],
  }

  const cards = [
    ...makeCards(chapterMemory, subjectCognition, [
      ['Mémoire de travail : définition', 'Système qui maintient et manipule une petite quantité d’informations à court terme pour réaliser une tâche.', { repetitions: 3, interval: 18, ease: 2.6, dueDate: now + 12 * DAY_MS, totalReviews: 5 }],
      ['Encodage profond', 'Traitement du sens : relier, expliquer, illustrer, donner des exemples. Il crée des indices de récupération.', { repetitions: 2, interval: 8, ease: 2.5, dueDate: now + 4 * DAY_MS, totalReviews: 3 }],
      ['Effet de test', 'Se tester améliore la rétention davantage que relire, car l’effort de récupération consolide la trace.', { repetitions: 2, interval: 6, ease: 2.5, dueDate: now - 2 * 3600 * 1000, totalReviews: 2 }],
      ['Courbe de l’oubli', 'Sans rappel, la trace s’efface vite au début, puis la perte ralentit. Les rappels espacés stabilisent la mémoire.', { repetitions: 1, interval: 1, ease: 2.4, dueDate: now - 3600 * 1000, totalReviews: 1 }],
      ['Répétition espacée', 'Réviser à intervalles croissants (J1, J3, J7, J15) juste avant d’oublier, plutôt que tout le même jour.', { repetitions: 1, interval: 1, ease: 2.5, dueDate: now - 1800 * 1000, totalReviews: 1 }],
      ['Interleaving', 'Alterner les chapitres ou types de problèmes pour entraîner la discrimination et le choix de stratégie.', { repetitions: 0, interval: 0, dueDate: now - 60 * 1000 }],
      ['Double codage', 'Associer une information verbale à une image ou un schéma pour multiplier les canaux de récupération.', {}],
      ['Illusion de maîtrise', 'Confondre la familiarité ressentie en relisant avec la capacité réelle à restituer sans support.', {}],
      ['Rôle du sommeil', 'Le sommeil consolide les traces, stabilise les apprentissages et soutient l’attention.', { repetitions: 3, interval: 20, ease: 2.7, dueDate: now + 20 * DAY_MS, totalReviews: 4 }],
      ['Mémoire reconstructive', 'On reconstruit un souvenir à partir d’indices ; on ne relit pas une copie parfaite.', { repetitions: 2, interval: 10, ease: 2.6, dueDate: now + 6 * DAY_MS, totalReviews: 3 }],
      ['Difficulté désirable', 'Une difficulté contrôlée pendant l’apprentissage améliore la rétention à long terme, même si elle ralentit la performance immédiate.', {}],
      ['Plan de révision idéal', 'Rappels actifs espacés, alternance, correction des erreurs et sommeil régulier.', {}],
    ]),
    ...makeCards(chapterAttention, subjectCognition, [
      ['Attention sélective', 'Capacité à choisir un signal pertinent et à ignorer les distracteurs.', {}],
      ['Attention soutenue', 'Capacité à maintenir l’effort attentionnel sur une durée.', {}],
      ['Coût de commutation', 'Perte de performance et de temps lorsqu’on alterne entre deux tâches.', { repetitions: 1, interval: 1, ease: 2.4, dueDate: now - 2 * 3600 * 1000, totalReviews: 1 }],
      ['Mythe du multitâche', 'Le cerveau alterne entre les tâches au lieu de les traiter vraiment en parallèle ; la qualité baisse.', {}],
      ['Flow', 'État de concentration profonde quand le défi est adapté, l’objectif clair et le feedback immédiat.', {}],
      ['Rituel de démarrage', 'Même lieu, même heure, téléphone rangé, intention écrite : des indices qui déclenchent la concentration.', {}],
      ['Pause réparatrice', 'Une pause sans écran (marche, respiration, repos) restaure mieux l’attention qu’un défilement.', {}],
      ['Gestion des distractions', 'Noter la distraction puis revenir doucement à la tâche ; ce retour est l’entraînement.', {}],
    ]),
    ...makeCards(chapterContrat, subjectDroit, [
      ['Critère du contrat de travail', 'La subordination juridique : directives, contrôle, sanctions possibles. Elle s’apprécie par les faits.', { repetitions: 2, interval: 7, ease: 2.5, dueDate: now - 3600 * 1000, totalReviews: 2 }],
      ['CDI', 'Contrat à durée indéterminée, forme de droit commun ; rupture encadrée.', { repetitions: 2, interval: 9, ease: 2.5, dueDate: now + 5 * DAY_MS, totalReviews: 2 }],
      ['CDD', 'Contrat d’exception : écrit, motivé, avec un terme ; requalification possible en cas d’irrégularité.', { repetitions: 1, interval: 1, ease: 2.4, dueDate: now - 60 * 1000, totalReviews: 1 }],
      ['Période d’essai', 'Doit être prévue et limitée ; rupture avec délai de prévenance, sans motivation en principe.', {}],
      ['Clause de non-concurrence', 'Valable si limitée dans le temps et l’espace, justifiée et assortie d’une contrepartie financière.', {}],
      ['Rupture conventionnelle', 'Accord entre salarié et employeur, soumis à homologation, avec effets d’une rupture amiable.', {}],
      ['Démission', 'Acte clair et non équivoque du salarié ; elle n’a pas à être motivée par l’employeur.', {}],
      ['Licenciement', 'Rupture à l’initiative de l’employeur, nécessitant une cause réelle et sérieuse et une procédure.', {}],
      ['Clause illicite', 'Clause contraire à la loi : elle est réputée non écrite, sans nécessairement annuler tout le contrat.', {}],
      ['Sous-traitance vs salariat', 'Le juge examine le faisceau d’indices de subordination (horaires, matériel, directives, dépendance).', {}],
    ]),
  ]

  const activities = [
    activity('flashcard', 5, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'good' }),
    activity('flashcard', 5, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'easy' }),
    activity('lesson', 4, { chapterId: chapterMemory.id, subjectId: subjectCognition.id }),
    activity('qcm', 4, { chapterId: chapterContrat.id, subjectId: subjectDroit.id, score: 66, correct: 4, total: 6 }),
    activity('flashcard', 4, { chapterId: chapterContrat.id, subjectId: subjectDroit.id, rating: 'good' }),
    activity('qcm', 3, { chapterId: chapterAttention.id, subjectId: subjectCognition.id, score: 50, correct: 2, total: 4 }),
    activity('flashcard', 3, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'good' }),
    activity('flashcard', 3, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'again' }),
    activity('feynman', 2, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, score: 72 }),
    activity('qcm', 2, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, score: 75, correct: 6, total: 8 }),
    activity('flashcard', 2, { chapterId: chapterContrat.id, subjectId: subjectDroit.id, rating: 'good' }),
    activity('flashcard', 1, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'easy' }),
    activity('flashcard', 1, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'good' }),
    activity('flashcard', 1, { chapterId: chapterAttention.id, subjectId: subjectCognition.id, rating: 'again' }),
    activity('flashcard', 0, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'good' }),
    activity('flashcard', 0, { chapterId: chapterContrat.id, subjectId: subjectDroit.id, rating: 'again' }),
    activity('flashcard', 0, { chapterId: chapterMemory.id, subjectId: subjectCognition.id, rating: 'good' }),
  ]

  return {
    subjects: [subjectCognition, subjectDroit],
    chapters: [chapterMemory, chapterAttention, chapterContrat],
    cards,
    activities,
  }
}

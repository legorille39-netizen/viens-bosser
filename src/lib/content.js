import { daysUntil, truncate, uid, wordCount } from './utils'

function asText(value, fallback = '') {
  if (typeof value === 'string') return value.trim() || fallback
  if (typeof value === 'number') return String(value)
  if (value && typeof value === 'object') {
    return asText(value.text ?? value.content ?? value.title ?? value.label, fallback)
  }
  return fallback
}

function asStringArray(value) {
  if (!Array.isArray(value)) {
    if (typeof value === 'string') return value.split('\n').map((line) => line.trim()).filter(Boolean)
    return []
  }
  return value.map((item) => asText(item)).filter(Boolean)
}

function parseIndex(value, choices = []) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value)
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (/^[A-Da-d]$/.test(trimmed)) return trimmed.toUpperCase().charCodeAt(0) - 65
    const numeric = Number(trimmed)
    if (Number.isFinite(numeric)) return Math.round(numeric)
    const found = choices.findIndex((choice) => choice.toLowerCase() === trimmed.toLowerCase())
    if (found !== -1) return found
  }
  return null
}

function normalizeChoices(raw) {
  let choices = raw.choices ?? raw.options ?? raw.propositions ?? raw.proposals ?? raw.answers
  if (!Array.isArray(choices)) {
    const values = []
    for (const key of ['A', 'B', 'C', 'D', 'a', 'b', 'c', 'd']) {
      if (raw[key] !== undefined) values.push(asText(raw[key]))
    }
    choices = values
  }
  return choices.map((choice) => asText(choice)).filter(Boolean).slice(0, 4)
}

function normalizeMiniQuestion(raw) {
  if (!raw) return null
  if (typeof raw === 'string') return null
  const question = asText(raw.question ?? raw.title)
  const choices = normalizeChoices(raw)
  if (!question || choices.length < 2) return null
  let answerIndex = parseIndex(
    raw.answerIndex ?? raw.correctIndex ?? raw.correct_answer_index ?? raw.answer ?? raw.bonneReponse,
    choices,
  )
  if (answerIndex === null || answerIndex < 0 || answerIndex >= choices.length) answerIndex = 0
  return {
    question,
    choices,
    answerIndex,
    explanation: asText(raw.explanation ?? raw.explication ?? raw.justification, 'Retiens cette notion clé.'),
  }
}

function normalizeLessonStep(raw, index) {
  if (typeof raw === 'string') {
    return {
      id: `step_${index}`,
      title: `Étape ${index + 1}`,
      content: raw,
      keyPoint: '',
      miniQuestion: null,
    }
  }
  if (!raw || typeof raw !== 'object') return null
  const content = asText(raw.content ?? raw.body ?? raw.text ?? raw.explanation)
  const title = asText(raw.title ?? raw.titre, `Étape ${index + 1}`)
  if (!content) return null
  return {
    id: asText(raw.id, `step_${index}`),
    title,
    content,
    keyPoint: asText(raw.keyPoint ?? raw.pointCle ?? raw.cle ?? raw.important),
    miniQuestion: normalizeMiniQuestion(raw.miniQuestion ?? raw.mini_question ?? raw.question),
  }
}

function normalizeLesson(raw, root) {
  let steps = raw
  if (steps && !Array.isArray(steps) && typeof steps === 'object') {
    steps = steps.steps ?? steps.etapes ?? steps.content
  }
  if (!steps && typeof root.content === 'string') steps = [root.content]
  if (typeof steps === 'string') {
    steps = steps
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean)
  }
  if (!Array.isArray(steps)) return []
  return steps.map(normalizeLessonStep).filter(Boolean).slice(0, 12)
}

function normalizeFlashcards(raw) {
  if (!Array.isArray(raw)) return []
  const cards = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const front = asText(item.front ?? item.recto ?? item.question ?? item.term)
      const back = asText(item.back ?? item.verso ?? item.answer ?? item.definition ?? item.reponse)
      if (!front || !back) return null
      return { front: truncate(front, 400), back: truncate(back, 1200) }
    })
    .filter(Boolean)
  const seen = new Set()
  return cards.filter((card) => {
    const key = card.front.toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).slice(0, 40)
}

function normalizeQcm(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const question = asText(item.question ?? item.enonce ?? item.prompt)
      const choices = normalizeChoices(item)
      if (!question || choices.length < 2) return null
      let answerIndex = parseIndex(
        item.answerIndex ?? item.correctIndex ?? item.correct_answer_index ?? item.answer ?? item.bonneReponse,
        choices,
      )
      if (answerIndex === null || answerIndex < 0 || answerIndex >= choices.length) answerIndex = 0
      return {
        id: asText(item.id, ''),
        question,
        choices,
        answerIndex,
        explanation: asText(
          item.explanation ?? item.explication ?? item.justification,
          `La bonne réponse est : ${choices[answerIndex]}.`,
        ),
      }
    })
    .filter(Boolean)
    .slice(0, 24)
}

function normalizeBranches(rawBranches) {
  if (!Array.isArray(rawBranches)) return []
  return rawBranches
    .map((branch) => {
      if (typeof branch === 'string') return { title: branch, children: [] }
      if (!branch || typeof branch !== 'object') return null
      const title = asText(branch.title ?? branch.titre ?? branch.label ?? branch.name ?? branch.concept)
      if (!title) return null
      let children = branch.children ?? branch.enfants ?? branch.subtopics ?? branch.details
      children = Array.isArray(children)
        ? children.map((child) => asText(child?.title ?? child?.label ?? child)).filter(Boolean).slice(0, 8)
        : []
      return { title, children }
    })
    .filter(Boolean)
    .slice(0, 8)
}

function normalizeMindmap(raw, fallbackTitle) {
  if (!raw) {
    return { title: fallbackTitle || 'Carte mentale', branches: [] }
  }
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const title = asText(raw.title ?? raw.titre ?? raw.root ?? raw.central, fallbackTitle || 'Carte mentale')
    let branchSource = raw.branches ?? raw.branches_list ?? raw.children
    if (!branchSource && Array.isArray(raw.nodes)) branchSource = raw.nodes
    const branches = normalizeBranches(branchSource)
    return { title, branches }
  }
  if (Array.isArray(raw)) {
    return { title: fallbackTitle || 'Carte mentale', branches: normalizeBranches(raw) }
  }
  return { title: fallbackTitle || 'Carte mentale', branches: [] }
}

function normalizePodcast(raw, fallbackTitle, root) {
  const scriptSource =
    raw?.script ?? raw?.transcript ?? raw?.texte ?? raw?.content ?? root?.podcastScript ?? root?.scriptPodcast
  if (!scriptSource) return null
  const script = Array.isArray(scriptSource)
    ? scriptSource.map((line) => asText(line)).filter(Boolean).join('\n\n')
    : asText(scriptSource)
  if (!script) return null
  return {
    title: asText(raw?.title ?? raw?.titre, `Podcast — ${fallbackTitle || 'Ton cours'}`),
    script,
    estimatedMinutes: Math.max(1, Math.round(Number(raw?.estimatedMinutes ?? raw?.duration) || wordCount(script) / 160)),
  }
}

function normalizeFiches(raw, summary) {
  if (!Array.isArray(raw)) {
    if (summary) return [{ title: 'L’essentiel', content: summary }]
    return []
  }
  const fiches = raw
    .map((item) => {
      if (typeof item === 'string') return { title: 'Fiche rapide', content: item.trim() }
      if (!item || typeof item !== 'object') return null
      const title = asText(item.title ?? item.titre, 'Fiche rapide')
      const content = asText(item.content ?? item.contenu ?? item.text ?? item.resume)
      if (!content) return null
      return { title, content }
    })
    .filter(Boolean)
  if (!fiches.length && summary) return [{ title: 'L’essentiel', content: summary }]
  return fiches.slice(0, 12)
}

function normalizeExercise(raw, index) {
  if (typeof raw === 'string') {
    return {
      id: uid('exo'),
      title: `Exercice ${index + 1}`,
      enonce: raw,
      indice: '',
      corrige: '',
    }
  }
  if (!raw || typeof raw !== 'object') return null
  const enonce = asText(raw.enonce ?? raw.question ?? raw.statement ?? raw.exercise)
  if (!enonce) return null
  return {
    id: asText(raw.id, uid('exo')),
    title: asText(raw.title ?? raw.titre, `Exercice ${index + 1}`),
    enonce,
    indice: asText(raw.indice ?? raw.hint ?? raw.clue),
    corrige: asText(raw.corrige ?? raw.correction ?? raw.answer ?? raw.solution),
  }
}

function normalizeExercises(raw, root) {
  const source = raw ?? root?.exercices ?? root?.td
  if (!Array.isArray(source)) return []
  return source.map(normalizeExercise).filter(Boolean).slice(0, 12)
}

function normalizeExamTips(raw) {
  return asStringArray(raw).slice(0, 10)
}

export function normalizeGeneratedChapter(raw, fallbackTitle = 'Nouveau chapitre') {
  if (!raw || typeof raw !== 'object') {
    throw new Error('La réponse de l’IA est vide ou mal formée.')
  }
  const root = raw.chapter && typeof raw.chapter === 'object' ? raw.chapter : raw
  const lesson = normalizeLesson(root.lesson ?? root.lecon ?? root.leçon, root)
  const flashcards = normalizeFlashcards(root.flashcards ?? root.cartes)
  const qcm = normalizeQcm(root.qcm ?? root.quiz ?? root.questions)
  const mindmap = normalizeMindmap(root.mindmap ?? root.carteMentale ?? root.mind_map, root.title)
  const podcast = normalizePodcast(root.podcast, root.title, root)
  const summary = asText(
    root.summary ?? root.resume ?? root.résumé ?? root.description,
    lesson[0] ? truncate(lesson[0].content, 260) : '',
  )
  const fiches = normalizeFiches(root.fiches ?? root.sheets, summary)
  const exercises = normalizeExercises(root.exercises ?? root.exercices, root)
  const examTips = normalizeExamTips(root.examTips ?? root.conseilsExamen ?? root.tips)
  const title = asText(root.title ?? root.titre ?? root.chapterTitle, fallbackTitle)
  const estimatedMinutes = Math.max(
    5,
    Math.round(
      Number(root.estimatedMinutes ?? root.dureeEstimee) ||
        Math.max(
          lesson.length * 4,
          (podcast?.estimatedMinutes || 0) + 5,
        ),
    ),
  )

  const hasContent = lesson.length || flashcards.length || qcm.length || mindmap.branches.length
  if (!hasContent) {
    throw new Error('L’IA n’a pas produit assez de contenu exploitable. Essaie de renvoyer le document.')
  }

  return {
    title,
    summary,
    estimatedMinutes,
    lesson,
    flashcards,
    qcm,
    mindmap,
    podcast,
    fiches,
    exercises,
    examTips,
  }
}

export function makeChapterRecord(subjectId, generated, meta = {}) {
  return {
    id: uid('chap'),
    subjectId,
    title: generated.title,
    summary: generated.summary,
    estimatedMinutes: generated.estimatedMinutes,
    lesson: generated.lesson,
    qcm: generated.qcm,
    mindmap: generated.mindmap,
    podcast: generated.podcast,
    fiches: generated.fiches,
    exercises: generated.exercises,
    examTips: generated.examTips,
    lessonDone: false,
    lessonCompletedAt: null,
    qcmStats: { attempts: 0, bestScore: 0, lastScore: 0 },
    createdAt: Date.now(),
    generatedAt: Date.now(),
    sourceType: meta.sourceType || 'import',
    sourceName: meta.sourceName || '',
    examPredictions: [],
    examPredictionsAt: null,
  }
}

export function createEmptyChapter(subjectId, title) {
  return {
    id: uid('chap'),
    subjectId,
    title: title?.trim() || 'Nouveau chapitre',
    summary: '',
    estimatedMinutes: 0,
    lesson: [],
    qcm: [],
    mindmap: { title: title?.trim() || 'Nouveau chapitre', branches: [] },
    podcast: null,
    fiches: [],
    exercises: [],
    examTips: [],
    lessonDone: false,
    lessonCompletedAt: null,
    qcmStats: { attempts: 0, bestScore: 0, lastScore: 0 },
    createdAt: Date.now(),
    generatedAt: null,
    sourceType: 'manuel',
    sourceName: '',
    examPredictions: [],
    examPredictionsAt: null,
  }
}

export function cardsFromGenerated(chapter, generated, subjectName = '') {
  return generated.flashcards.map((card, index) => ({
    id: uid('card'),
    dedupeKey: `import_${chapter.id}_${index}`,
    chapterId: chapter.id,
    subjectId: chapter.subjectId,
    chapterTitle: chapter.title,
    subjectName,
    front: card.front,
    back: card.back,
    origin: 'import',
    createdAt: Date.now(),
    dueDate: Date.now(),
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    totalReviews: 0,
    lapses: 0,
    suspended: false,
  }))
}

export function qcmErrorCard(chapter, question, questionIndex, subjectName = '') {
  const correct = question.choices[question.answerIndex] || ''
  return {
    id: uid('card'),
    dedupeKey: `qcm_${chapter.id}_${questionIndex}`,
    chapterId: chapter.id,
    subjectId: chapter.subjectId,
    chapterTitle: chapter.title,
    subjectName,
    front: `QCM — ${question.question}`,
    back: `${correct}${question.explanation ? `\n\n${question.explanation}` : ''}`,
    origin: 'qcm',
    createdAt: Date.now(),
    dueDate: Date.now(),
    ease: 2.5,
    interval: 0,
    repetitions: 0,
    totalReviews: 0,
    lapses: 0,
    suspended: false,
  }
}

export function normalizeFeynmanFeedback(raw) {
  const root = raw && typeof raw === 'object' ? raw : {}
  let score = Number(root.score ?? root.note ?? 0)
  if (!Number.isFinite(score)) score = 0
  if (score > 0 && score <= 1) score *= 100
  score = Math.max(0, Math.min(100, Math.round(score)))
  const manquesRaw = root.manques ?? root.missing ?? root.oublis ?? []
  const manques = Array.isArray(manquesRaw)
    ? manquesRaw.map((item) => {
        if (typeof item === 'string') return { point: item, explication: '' }
        if (!item || typeof item !== 'object') return null
        const point = asText(item.point ?? item.title ?? item.manque ?? item.idea)
        if (!point) return null
        return {
          point,
          explication: asText(item.explication ?? item.explanation ?? item.detail ?? item.why),
        }
      }).filter(Boolean)
    : []
  return {
    score,
    global: asText(root.global ?? root.commentaire ?? root.feedback ?? root.bilan, 'Analyse terminée.'),
    pointsForts: asStringArray(root.pointsForts ?? root.strengths),
    manques: manques.slice(0, 8),
    prochaineEtape: asText(root.prochaineEtape ?? root.nextStep ?? root.conseil, ''),
    question: asText(root.question ?? root.quiz, ''),
  }
}

export function normalizeExamPredictions(raw) {
  const root = raw && typeof raw === 'object' ? raw : {}
  const predictionsRaw = root.predictions ?? root.questions ?? root.pronostics
  if (!Array.isArray(predictionsRaw) || predictionsRaw.length === 0) {
    throw new Error('L’IA n’a pas renvoyé de prédiction exploitable. Réessaie.')
  }
  const predictions = predictionsRaw
    .map((item, index) => {
      if (!item || typeof item !== 'object') return null
      const question = asText(item.question ?? item.titre ?? item.prediction)
      if (!question) return null
      let probability = Number(item.probability ?? item.probabilite ?? item.chance ?? 60)
      if (!Number.isFinite(probability)) probability = 60
      if (probability > 0 && probability <= 1) probability *= 100
      probability = Math.round(Math.max(0, Math.min(100, probability)))
      return {
        id: `prediction_${index + 1}`,
        question,
        probability,
        type: asText(item.type ?? item.format, 'Question de cours'),
        corrige: asText(item.corrige ?? item.correction ?? item.answer ?? item.reponse),
        conseils: asText(item.conseils ?? item.tips ?? item.conseil ?? item.methode),
        chapterTitle: asText(item.chapterTitle ?? item.chapitre ?? item.chapter, ''),
      }
    })
    .filter(Boolean)
  if (!predictions.length) throw new Error('Les prédictions reçues sont vides.')
  return {
    predictions: predictions.slice(0, 15),
    themes: asStringArray(root.themes ?? root.themesProbables ?? root.keyThemes).slice(0, 10),
    conseils: asStringArray(root.conseils ?? root.tips ?? root.advice).slice(0, 10),
    generatedAt: Date.now(),
  }
}

export function normalizeExercisePayload(raw) {
  const root = raw && typeof raw === 'object' ? raw : {}
  const source = Array.isArray(raw) ? raw : root.exercises ?? root.exercices ?? root.td
  if (!Array.isArray(source)) throw new Error('Aucun exercice n’a été généré.')
  const exercises = source.map(normalizeExercise).filter(Boolean).slice(0, 10)
  if (!exercises.length) throw new Error('Les exercices reçus sont vides.')
  return exercises
}

export function normalizeCardText(front, back) {
  return {
    front: asText(front),
    back: asText(back),
  }
}

export function examPromptText(chapters) {
  return chapters
    .map((chapter, index) => {
      const lessonText = (chapter.lesson || [])
        .map((step) => `${step.title}\n${step.content}${step.keyPoint ? `\nPoint clé : ${step.keyPoint}` : ''}`)
        .join('\n')
      const qcmText = (chapter.qcm || [])
        .map((question) => `${question.question} → ${question.choices[question.answerIndex]}`)
        .join('\n')
      const exercises = (chapter.exercises || [])
        .map((exercise) => `${exercise.title} — ${exercise.enonce}\nCorrection : ${exercise.corrige}`)
        .join('\n')
      return [
        `CHAPITRE ${index + 1} : ${chapter.title}`,
        `Résumé : ${chapter.summary || 'non fourni'}`,
        `Leçon : ${lessonText || 'non fournie'}`,
        `QCM : ${qcmText || 'aucun'}`,
        `Exercices / TD : ${exercises || 'aucun'}`,
      ].join('\n')
    })
    .join('\n\n---\n\n')
    .slice(0, 90000)
}

export function examDateInfo(subject) {
  if (!subject?.examDate) return null
  const days = daysUntil(subject.examDate)
  return { days, label: days < 0 ? 'Passé' : days === 0 ? 'Aujourd’hui' : `J-${days}` }
}

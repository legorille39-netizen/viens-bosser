import {
  APP_NAME,
  BACKUP_FORMAT,
  BACKUP_VERSION,
  DEFAULT_SETTINGS,
} from './constants'

export const DAY_MS = 24 * 60 * 60 * 1000

export function uid(prefix = 'id') {
  if (globalThis.crypto?.randomUUID) return `${prefix}_${crypto.randomUUID()}`
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export function startOfDay(value = new Date()) {
  const date = new Date(value)
  date.setHours(0, 0, 0, 0)
  return date
}

export function addDays(value, amount) {
  const date = new Date(value)
  date.setDate(date.getDate() + amount)
  return date
}

export function dateKey(value = new Date()) {
  const date = new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDateKey(key) {
  if (!key || typeof key !== 'string') return null
  const [year, month, day] = key.split('-').map(Number)
  if (!year || !month || !day) return null
  return new Date(year, month - 1, day)
}

export function formatLongDate(value = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date(value))
}

export function formatFullDate(value = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value))
}

export function formatShortDate(value = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value))
}

export function formatDateTime(value = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatTime(value = new Date()) {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatDateInput(value) {
  if (!value) return ''
  return dateKey(value)
}

export function getWeekDays(base = new Date()) {
  const day = startOfDay(base)
  const mondayOffset = (day.getDay() + 6) % 7
  const monday = addDays(day, -mondayOffset)
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index))
}

export function formatWeekRange(days) {
  if (!days?.length) return ''
  const first = days[0]
  const last = days[6]
  const sameMonth = first.getMonth() === last.getMonth()
  const fmtStart = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: sameMonth ? undefined : 'short',
  }).format(first)
  const fmtEnd = new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
  }).format(last)
  return `${fmtStart} – ${fmtEnd}`
}

export function daysUntil(dateValue) {
  if (!dateValue) return null
  const target = typeof dateValue === 'string' ? parseDateKey(dateValue.slice(0, 10)) : startOfDay(dateValue)
  if (!target || Number.isNaN(target.getTime())) return null
  return Math.round((startOfDay(target) - startOfDay(new Date())) / DAY_MS)
}

export function countdownLabel(dateValue) {
  const days = daysUntil(dateValue)
  if (days === null) return ''
  if (days < 0) return 'Date passée'
  if (days === 0) return "Aujourd'hui"
  if (days === 1) return 'Demain'
  return `Dans ${days} jours`
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 6) return 'Encore debout'
  if (hour < 12) return 'Bonjour'
  if (hour < 18) return 'Bon après-midi'
  return 'Bonsoir'
}

export function firstName(name) {
  if (!name || !name.trim()) return ''
  return name.trim().split(/\s+/)[0]
}

export function initials(name) {
  const value = name?.trim()
  if (!value) return 'VB'
  const parts = value.split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function plural(count, singular, pluralValue = null) {
  return `${count} ${count > 1 ? pluralValue || `${singular}s` : singular}`
}

export function truncate(text, max = 120) {
  if (!text || text.length <= max) return text || ''
  return `${text.slice(0, max).trimEnd()}…`
}

export function wordCount(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length
}

export function readingMinutes(text) {
  return Math.max(1, Math.round(wordCount(text) / 200))
}

export function formatMinutes(minutes) {
  const value = Math.max(0, Math.round(minutes))
  if (value < 60) return `${value} min`
  const hours = Math.floor(value / 60)
  const rest = value % 60
  return rest ? `${hours} h ${rest}` : `${hours} h`
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes)) return ''
  if (bytes < 1024) return `${bytes} o`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`
}

export function isLightColor(hex) {
  if (!hex) return false
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 > 160
}

export function withAlpha(hex, alpha) {
  if (!hex) return `rgba(139, 92, 246, ${alpha})`
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export function isCardDue(card, now = Date.now()) {
  if (!card || card.suspended) return false
  return Number(card.dueDate || 0) <= now
}

export function isCardMastered(card) {
  return (card?.repetitions || 0) >= 2 || (card?.interval || 0) >= 6
}

export function dueCards(cards, now = Date.now()) {
  return (cards || []).filter((card) => isCardDue(card, now))
}

export function cardsForChapter(cards, chapterId) {
  return (cards || []).filter((card) => card.chapterId === chapterId)
}

export function cardsForSubject(cards, subjectId) {
  return (cards || []).filter((card) => card.subjectId === subjectId)
}

export function chapterProgress(chapter, allCards = []) {
  if (!chapter) return 0
  const cards = cardsForChapter(allCards, chapter.id)
  const hasLesson = Array.isArray(chapter.lesson) && chapter.lesson.length > 0
  const hasQcm = Array.isArray(chapter.qcm) && chapter.qcm.length > 0
  const hasCards = cards.length > 0
  if (!hasLesson && !hasCards && !hasQcm) return 0

  let earned = 0
  let possible = 0
  if (hasLesson) {
    possible += 40
    if (chapter.lessonDone) earned += 40
  }
  if (hasCards) {
    possible += 35
    const mastered = cards.filter(isCardMastered).length
    earned += 35 * (mastered / cards.length)
  }
  if (hasQcm) {
    possible += 25
    const best = clamp(Number(chapter.qcmStats?.bestScore) || 0, 0, 100)
    earned += 25 * (best / 100)
  }
  if (!possible) return 0
  return Math.round((earned / possible) * 100)
}

export function subjectProgress(subjectId, chapters, cards) {
  const list = (chapters || []).filter((chapter) => chapter.subjectId === subjectId)
  if (!list.length) return 0
  const total = list.reduce((sum, chapter) => sum + chapterProgress(chapter, cards), 0)
  return Math.round(total / list.length)
}

export function subjectCounters(subjectId, chapters, cards, now = Date.now()) {
  const subjectChapters = (chapters || []).filter((chapter) => chapter.subjectId === subjectId)
  const subjectCards = cardsForSubject(cards, subjectId)
  return {
    chapters: subjectChapters.length,
    cards: subjectCards.length,
    due: subjectCards.filter((card) => isCardDue(card, now)).length,
    mastered: subjectCards.filter(isCardMastered).length,
    progress: subjectProgress(subjectId, chapters, cards),
    lessons: subjectChapters.filter((chapter) => chapter.lessonDone).length,
  }
}

export function getScoreMessage(score) {
  if (score >= 90) return 'Excellent ! Tu maîtrises.'
  if (score >= 75) return 'Très bien, encore un petit effort.'
  if (score >= 50) return 'C’est en progrès, continue.'
  return 'Pas de panique : révise et retente.'
}

export function getDisplayName(settings) {
  return settings?.name?.trim() || 'toi'
}

export function getDailyActivityCount(activities, day = dateKey()) {
  return (activities || []).filter((activity) => activity.dateKey === day).length
}

export function buildWeekActivity(activities, daysCount = 7) {
  const today = startOfDay(new Date())
  const days = []
  for (let index = daysCount - 1; index >= 0; index -= 1) {
    const date = addDays(today, -index)
    const key = dateKey(date)
    const entries = (activities || []).filter((activity) => activity.dateKey === key)
    days.push({
      key,
      date,
      label: new Intl.DateTimeFormat('fr-FR', { weekday: 'narrow' }).format(date),
      shortDate: new Intl.DateTimeFormat('fr-FR', { day: 'numeric' }).format(date),
      count: entries.length,
      reviews: entries.filter((entry) => entry.type === 'flashcard').length,
      isToday: key === dateKey(today),
    })
  }
  return days
}

export function computeStreak(activities) {
  const days = new Set((activities || []).map((activity) => activity.dateKey).filter(Boolean))
  if (!days.size) return 0
  const today = startOfDay(new Date())
  let cursor = today
  if (!days.has(dateKey(today))) {
    const yesterday = addDays(today, -1)
    if (!days.has(dateKey(yesterday))) return 0
    cursor = yesterday
  }
  let streak = 0
  while (days.has(dateKey(cursor))) {
    streak += 1
    cursor = addDays(cursor, -1)
  }
  return streak
}

export function computeGlobalStats({ cards = [], activities = [], chapters = [], settings = {} }) {
  const now = Date.now()
  const totalCards = cards.length
  const mastered = cards.filter(isCardMastered).length
  const due = cards.filter((card) => isCardDue(card, now)).length
  const reviews = activities.filter((activity) => activity.type === 'flashcard')
  const quizzes = activities.filter((activity) => activity.type === 'qcm')
  const totalQuizQuestions = quizzes.reduce((sum, activity) => sum + (Number(activity.total) || 0), 0)
  const correctQuizQuestions = quizzes.reduce((sum, activity) => sum + (Number(activity.correct) || 0), 0)
  const week = buildWeekActivity(activities, 7)
  const todayCount = getDailyActivityCount(activities)
  const goal = Math.max(1, Number(settings.dailyGoal) || 20)
  const activeDays = new Set(activities.map((activity) => activity.dateKey).filter(Boolean)).size
  return {
    totalCards,
    mastered,
    due,
    masteryRate: totalCards ? Math.round((mastered / totalCards) * 100) : 0,
    reviews: reviews.length,
    quizAttempts: quizzes.length,
    quizAccuracy: totalQuizQuestions ? Math.round((correctQuizQuestions / totalQuizQuestions) * 100) : 0,
    week,
    todayCount,
    goal,
    goalProgress: Math.min(100, Math.round((todayCount / goal) * 100)),
    streak: computeStreak(activities),
    activeDays,
    chaptersDone: chapters.filter((chapter) => chapter.lessonDone).length,
    totalChapters: chapters.length,
  }
}

export function getUpcomingExams(subjects, limit = 3) {
  return (subjects || [])
    .filter((subject) => subject.examDate)
    .map((subject) => ({ ...subject, days: daysUntil(subject.examDate) }))
    .filter((subject) => subject.days !== null && subject.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, limit)
}

export function scheduleCard(card, rating) {
  const quality = rating === 'again' ? 1 : rating === 'easy' ? 5 : 4
  let ease = Number(card.ease) || 2.5
  let interval = Math.max(0, Number(card.interval) || 0)
  let repetitions = Math.max(0, Number(card.repetitions) || 0)
  const now = Date.now()
  let dueDate

  if (quality < 3) {
    repetitions = 0
    interval = 0
    ease = Math.max(1.3, ease - 0.2)
    dueDate = now + 10 * 60 * 1000
  } else {
    if (repetitions === 0) interval = 1
    else if (repetitions === 1) interval = 6
    else interval = Math.round(Math.max(1, interval) * ease)
    ease = Math.max(1.3, ease + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02)))
    repetitions += 1
    dueDate = now + interval * DAY_MS
  }

  return {
    ...card,
    ease: Number(ease.toFixed(2)),
    interval,
    repetitions,
    dueDate,
    lastReviewedAt: now,
    lastRating: rating,
    totalReviews: (Number(card.totalReviews) || 0) + 1,
    lapses: (Number(card.lapses) || 0) + (rating === 'again' ? 1 : 0),
  }
}

export function nextIntervalPreview(card, rating) {
  if (rating === 'again') return '10 min'
  const ease = Number(card?.ease) || 2.5
  const reps = Number(card?.repetitions) || 0
  const interval = Number(card?.interval) || 0
  if (reps === 0) return '1 j'
  if (reps === 1) return '6 j'
  const days = Math.round(Math.max(1, interval) * ease)
  return `${days} j`
}

export function cleanJsonText(text) {
  if (!text) return ''
  let value = String(text).trim()
  value = value.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '')
  const start = value.indexOf('{')
  const end = value.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) value = value.slice(start, end + 1)
  return value.trim()
}

export function safeJsonParse(text) {
  const cleaned = cleanJsonText(text)
  try {
    return JSON.parse(cleaned)
  } catch {
    const repaired = cleaned
      .replace(/,\s*([}\]])/g, '$1')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    return JSON.parse(repaired)
  }
}

export function createBackup(data, includeApiKey = false) {
  const settings = { ...(data.settings || {}) }
  if (!includeApiKey) settings.apiKey = ''
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    app: APP_NAME,
    exportedAt: new Date().toISOString(),
    data: {
      settings,
      subjects: data.subjects || [],
      chapters: data.chapters || [],
      cards: data.cards || [],
      activities: data.activities || [],
    },
  }
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

export function parseBackup(raw) {
  let parsed = raw
  if (typeof raw === 'string') {
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new Error('Ce fichier n’est pas un JSON valide.')
    }
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Le fichier de sauvegarde est vide ou illisible.')
  }
  if (parsed.format !== BACKUP_FORMAT || !parsed.data) {
    throw new Error('Ce fichier n’est pas une sauvegarde Viens bosser.')
  }
  if (!Array.isArray(parsed.data.subjects) || !Array.isArray(parsed.data.chapters)) {
    throw new Error('La sauvegarde est incomplète.')
  }

  const subjects = parsed.data.subjects
    .filter((subject) => subject && typeof subject.id === 'string' && subject.name)
    .map((subject) => ({
      ...subject,
      createdAt: Number(subject.createdAt) || Date.now(),
    }))
  const subjectIds = new Set(subjects.map((subject) => subject.id))
  const chapters = parsed.data.chapters
    .filter((chapter) => chapter && typeof chapter.id === 'string' && subjectIds.has(chapter.subjectId))
    .map((chapter) => ({
      ...chapter,
      title: chapter.title || 'Chapitre sans titre',
      lesson: asArray(chapter.lesson),
      qcm: asArray(chapter.qcm),
      exercises: asArray(chapter.exercises),
      fiches: asArray(chapter.fiches),
      examTips: asArray(chapter.examTips),
      mindmap: chapter.mindmap && typeof chapter.mindmap === 'object' ? chapter.mindmap : { title: chapter.title, branches: [] },
      qcmStats: chapter.qcmStats || { attempts: 0, bestScore: 0 },
      createdAt: Number(chapter.createdAt) || Date.now(),
    }))
  const chapterIds = new Set(chapters.map((chapter) => chapter.id))
  const cards = asArray(parsed.data.cards)
    .filter((card) => card && typeof card.id === 'string' && chapterIds.has(card.chapterId))
    .map((card) => ({
      ...card,
      dueDate: Number(card.dueDate) || Date.now(),
      ease: Number(card.ease) || 2.5,
      interval: Number(card.interval) || 0,
      repetitions: Number(card.repetitions) || 0,
    }))
  const activities = asArray(parsed.data.activities)
    .filter((activity) => activity && typeof activity.id === 'string')
    .map((activity) => ({
      ...activity,
      createdAt: Number(activity.createdAt) || Date.now(),
      dateKey: activity.dateKey || dateKey(activity.createdAt || Date.now()),
    }))
  const settings = {
    ...DEFAULT_SETTINGS,
    ...(parsed.data.settings && typeof parsed.data.settings === 'object' ? parsed.data.settings : {}),
    apiKey: typeof parsed.data.settings?.apiKey === 'string' ? parsed.data.settings.apiKey : '',
  }
  return {
    settings,
    subjects,
    chapters,
    cards,
    activities,
    meta: {
      exportedAt: parsed.exportedAt,
      version: parsed.version,
      counts: {
        subjects: subjects.length,
        chapters: chapters.length,
        cards: cards.length,
        activities: activities.length,
      },
    },
  }
}

export function downloadJsonFile(data, filename = 'viens-bosser-sauvegarde.json') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function readFileAsText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result || ''))
    reader.onerror = () => reject(new Error('Impossible de lire ce fichier.'))
    reader.readAsText(file)
  })
}

export function formatDueDate(card) {
  if (!card?.dueDate) return 'Nouvelle'
  const due = startOfDay(card.dueDate)
  const today = startOfDay(new Date())
  const diff = Math.round((due - today) / DAY_MS)
  if (diff < 0) return 'À revoir'
  if (diff === 0) return "Aujourd'hui"
  if (diff === 1) return 'Demain'
  return `Dans ${diff} j`
}

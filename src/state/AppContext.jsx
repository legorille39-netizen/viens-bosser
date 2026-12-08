import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { DEFAULT_SETTINGS } from '../lib/constants'
import {
  clearAllData,
  deleteRecord,
  deleteRecordsByIndex,
  loadAllData,
  putRecord,
  putRecords,
  replaceAllData,
  saveSettingsRecord,
} from '../lib/db'
import { buildDemoData } from '../lib/demo'
import {
  cardsFromGenerated,
  createEmptyChapter,
  makeChapterRecord,
  qcmErrorCard,
} from '../lib/content'
import {
  createBackup,
  dateKey,
  isCardDue,
  scheduleCard,
  uid,
} from '../lib/utils'

const AppContext = createContext(null)

const emptyData = {
  settings: { ...DEFAULT_SETTINGS },
  subjects: [],
  chapters: [],
  cards: [],
  activities: [],
}

export function AppProvider({ children }) {
  const [data, setData] = useState(emptyData)
  const dataRef = useRef(emptyData)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [toasts, setToasts] = useState([])
  const [now, setNow] = useState(Date.now())
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  const [canInstall, setCanInstall] = useState(false)
  const [isInstalled, setIsInstalled] = useState(
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(display-mode: standalone)').matches
      : false,
  )
  const installEventRef = useRef(null)
  const toastTimers = useRef(new Map())

  const setDataAndRef = useCallback((next) => {
    dataRef.current = next
    setData(next)
  }, [])

  const refresh = useCallback(async () => {
    const loaded = await loadAllData()
    const settings = { ...DEFAULT_SETTINGS, ...(loaded.settings || {}) }
    if (!loaded.settings) await saveSettingsRecord(settings)
    const next = {
      settings,
      subjects: loaded.subjects || [],
      chapters: loaded.chapters || [],
      cards: loaded.cards || [],
      activities: loaded.activities || [],
    }
    setDataAndRef(next)
    return next
  }, [setDataAndRef])

  useEffect(() => {
    let active = true
    ;(async () => {
      try {
        const loaded = await loadAllData()
        const settings = { ...DEFAULT_SETTINGS, ...(loaded.settings || {}) }
        if (!loaded.settings) await saveSettingsRecord(settings)
        if (!active) return
        const next = {
          settings,
          subjects: loaded.subjects || [],
          chapters: loaded.chapters || [],
          cards: loaded.cards || [],
          activities: loaded.activities || [],
        }
        setDataAndRef(next)
      } catch (error) {
        console.error('Erreur IndexedDB', error)
        if (active) {
          setLoadError(
            'Impossible d’ouvrir le stockage local. Ferme les autres onglets de Viens bosser puis recharge la page.',
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    })()
    return () => {
      active = false
    }
  }, [setDataAndRef])

  useEffect(() => {
    document.documentElement.dataset.theme = data.settings.appearance || 'violet'
    document.documentElement.classList.toggle('reduce-motion', Boolean(data.settings.reducedMotion))
    const themeMeta = document.querySelector('meta[name="theme-color"]')
    if (themeMeta) {
      const colors = { violet: '#0b0614', noir: '#050508', prune: '#120a14' }
      themeMeta.setAttribute('content', colors[data.settings.appearance] || '#0b0614')
    }
  }, [data.settings.appearance, data.settings.reducedMotion])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault()
      installEventRef.current = event
      setCanInstall(true)
    }
    const onInstalled = () => {
      setCanInstall(false)
      setIsInstalled(true)
      installEventRef.current = null
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  useEffect(() => () => {
    for (const timer of toastTimers.current.values()) window.clearTimeout(timer)
    toastTimers.current.clear()
  }, [])

  const toast = useCallback((message, type = 'success') => {
    if (!message) return
    const id = uid('toast')
    setToasts((current) => [...current.slice(-2), { id, message, type }])
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id))
      toastTimers.current.delete(id)
    }, 4200)
    toastTimers.current.set(id, timer)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id))
    const timer = toastTimers.current.get(id)
    if (timer) window.clearTimeout(timer)
    toastTimers.current.delete(id)
  }, [])

  const updateSettings = useCallback(async (patch) => {
    const previous = dataRef.current.settings
    const nextSettings = { ...previous, ...patch }
    dataRef.current = { ...dataRef.current, settings: nextSettings }
    setData(dataRef.current)
    await saveSettingsRecord(nextSettings)
    return nextSettings
  }, [])

  const createSubject = useCallback(async ({ name, color, icon }) => {
    const subject = {
      id: uid('subj'),
      name: String(name || '').trim(),
      color: color || '#8b5cf6',
      icon: icon || 'BookOpen',
      createdAt: Date.now(),
      examDate: '',
      examPredictions: [],
      examPredictionsAt: null,
    }
    await putRecord('subjects', subject)
    const next = { ...dataRef.current, subjects: [...dataRef.current.subjects, subject] }
    setDataAndRef(next)
    return subject
  }, [setDataAndRef])

  const updateSubject = useCallback(async (subjectId, patch) => {
    const existing = dataRef.current.subjects.find((subject) => subject.id === subjectId)
    if (!existing) throw new Error('Matière introuvable.')
    const updated = { ...existing, ...patch }
    await putRecord('subjects', updated)
    let nextCards = dataRef.current.cards
    if (patch.name && patch.name !== existing.name) {
      nextCards = nextCards.map((card) => (
        card.subjectId === subjectId ? { ...card, subjectName: patch.name } : card
      ))
      const changed = nextCards.filter((card) => card.subjectId === subjectId)
      await putRecords('cards', changed)
    }
    const next = {
      ...dataRef.current,
      subjects: dataRef.current.subjects.map((subject) => (subject.id === subjectId ? updated : subject)),
      cards: nextCards,
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const deleteSubject = useCallback(async (subjectId) => {
    await deleteRecord('subjects', subjectId)
    await deleteRecordsByIndex('chapters', 'subjectId', subjectId)
    await deleteRecordsByIndex('cards', 'subjectId', subjectId)
    const next = {
      ...dataRef.current,
      subjects: dataRef.current.subjects.filter((subject) => subject.id !== subjectId),
      chapters: dataRef.current.chapters.filter((chapter) => chapter.subjectId !== subjectId),
      cards: dataRef.current.cards.filter((card) => card.subjectId !== subjectId),
    }
    setDataAndRef(next)
  }, [setDataAndRef])

  const createChapter = useCallback(async (subjectId, title) => {
    const chapter = createEmptyChapter(subjectId, title)
    await putRecord('chapters', chapter)
    const next = { ...dataRef.current, chapters: [...dataRef.current.chapters, chapter] }
    setDataAndRef(next)
    return chapter
  }, [setDataAndRef])

  const updateChapter = useCallback(async (chapterId, patch) => {
    const existing = dataRef.current.chapters.find((chapter) => chapter.id === chapterId)
    if (!existing) throw new Error('Chapitre introuvable.')
    const updated = { ...existing, ...patch }
    await putRecord('chapters', updated)
    let nextCards = dataRef.current.cards
    if (patch.title && patch.title !== existing.title) {
      nextCards = nextCards.map((card) => (
        card.chapterId === chapterId ? { ...card, chapterTitle: patch.title } : card
      ))
      await putRecords('cards', nextCards.filter((card) => card.chapterId === chapterId))
    }
    const next = {
      ...dataRef.current,
      chapters: dataRef.current.chapters.map((chapter) => (chapter.id === chapterId ? updated : chapter)),
      cards: nextCards,
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const deleteChapter = useCallback(async (chapterId) => {
    await deleteRecord('chapters', chapterId)
    await deleteRecordsByIndex('cards', 'chapterId', chapterId)
    const next = {
      ...dataRef.current,
      chapters: dataRef.current.chapters.filter((chapter) => chapter.id !== chapterId),
      cards: dataRef.current.cards.filter((card) => card.chapterId !== chapterId),
    }
    setDataAndRef(next)
  }, [setDataAndRef])

  const importGeneratedChapter = useCallback(async (subjectId, generated, meta = {}) => {
    const subject = dataRef.current.subjects.find((item) => item.id === subjectId)
    if (!subject) throw new Error('Choisis une matière valide pour importer ce chapitre.')
    const chapter = makeChapterRecord(subjectId, generated, meta)
    const cards = cardsFromGenerated(chapter, generated, subject.name)
    await putRecord('chapters', chapter)
    await putRecords('cards', cards)
    const next = {
      ...dataRef.current,
      chapters: [...dataRef.current.chapters, chapter],
      cards: [...dataRef.current.cards, ...cards],
    }
    setDataAndRef(next)
    return { chapter, cards }
  }, [setDataAndRef])

  const addManualCards = useCallback(async (chapterId, cardList, source = 'manuel') => {
    const chapter = dataRef.current.chapters.find((item) => item.id === chapterId)
    if (!chapter) throw new Error('Chapitre introuvable.')
    const subject = dataRef.current.subjects.find((item) => item.id === chapter.subjectId)
    const existingFronts = new Set(
      dataRef.current.cards
        .filter((card) => card.chapterId === chapterId)
        .map((card) => card.front.trim().toLowerCase()),
    )
    const created = []
    for (const item of cardList || []) {
      const front = String(item.front || '').trim()
      const back = String(item.back || '').trim()
      if (!front || !back) continue
      const key = front.toLowerCase()
      if (existingFronts.has(key)) continue
      existingFronts.add(key)
      created.push({
        id: uid('card'),
        dedupeKey: `${source}_${chapterId}_${uid()}`,
        chapterId,
        subjectId: chapter.subjectId,
        chapterTitle: chapter.title,
        subjectName: subject?.name || '',
        front,
        back,
        origin: source,
        createdAt: Date.now(),
        dueDate: Date.now(),
        ease: 2.5,
        interval: 0,
        repetitions: 0,
        totalReviews: 0,
        lapses: 0,
        suspended: false,
      })
    }
    if (created.length) {
      await putRecords('cards', created)
      const next = { ...dataRef.current, cards: [...dataRef.current.cards, ...created] }
      setDataAndRef(next)
    }
    return created
  }, [setDataAndRef])

  const deleteCard = useCallback(async (cardId) => {
    await deleteRecord('cards', cardId)
    const next = { ...dataRef.current, cards: dataRef.current.cards.filter((card) => card.id !== cardId) }
    setDataAndRef(next)
  }, [setDataAndRef])

  const addQcmErrorCard = useCallback(async (chapter, question, questionIndex) => {
    if (!chapter || !question) return null
    const key = `qcm_${chapter.id}_${questionIndex}`
    const exists = dataRef.current.cards.some((card) => card.dedupeKey === key)
    if (exists) return null
    const subject = dataRef.current.subjects.find((item) => item.id === chapter.subjectId)
    const card = qcmErrorCard(chapter, question, questionIndex, subject?.name || '')
    await putRecord('cards', card)
    const next = { ...dataRef.current, cards: [...dataRef.current.cards, card] }
    setDataAndRef(next)
    return card
  }, [setDataAndRef])

  const writeActivity = useCallback(async (activity) => {
    const entry = {
      id: uid('activity'),
      createdAt: Date.now(),
      dateKey: dateKey(),
      ...activity,
    }
    await putRecord('activities', entry)
    const next = { ...dataRef.current, activities: [entry, ...dataRef.current.activities] }
    setDataAndRef(next)
    return entry
  }, [setDataAndRef])

  const reviewCard = useCallback(async (cardId, rating) => {
    const card = dataRef.current.cards.find((item) => item.id === cardId)
    if (!card) throw new Error('Carte introuvable.')
    const updated = scheduleCard(card, rating)
    const activity = {
      id: uid('activity'),
      type: 'flashcard',
      createdAt: Date.now(),
      dateKey: dateKey(),
      chapterId: card.chapterId,
      subjectId: card.subjectId,
      rating,
    }
    await putRecord('cards', updated)
    await putRecord('activities', activity)
    const next = {
      ...dataRef.current,
      cards: dataRef.current.cards.map((item) => (item.id === cardId ? updated : item)),
      activities: [activity, ...dataRef.current.activities],
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const markLessonDone = useCallback(async (chapterId) => {
    const chapter = dataRef.current.chapters.find((item) => item.id === chapterId)
    if (!chapter) throw new Error('Chapitre introuvable.')
    const updated = {
      ...chapter,
      lessonDone: true,
      lessonCompletedAt: Date.now(),
    }
    const activity = {
      id: uid('activity'),
      type: 'lesson',
      createdAt: Date.now(),
      dateKey: dateKey(),
      chapterId,
      subjectId: chapter.subjectId,
    }
    await putRecord('chapters', updated)
    await putRecord('activities', activity)
    const next = {
      ...dataRef.current,
      chapters: dataRef.current.chapters.map((item) => (item.id === chapterId ? updated : item)),
      activities: [activity, ...dataRef.current.activities],
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const recordQuizResult = useCallback(async ({ chapterId, score, correct, total }) => {
    const chapter = dataRef.current.chapters.find((item) => item.id === chapterId)
    if (!chapter) return null
    const previousStats = chapter.qcmStats || { attempts: 0, bestScore: 0 }
    const updated = {
      ...chapter,
      qcmStats: {
        attempts: (Number(previousStats.attempts) || 0) + 1,
        bestScore: Math.max(Number(previousStats.bestScore) || 0, Number(score) || 0),
        lastScore: Number(score) || 0,
        lastAttemptAt: Date.now(),
      },
    }
    const activity = {
      id: uid('activity'),
      type: 'qcm',
      createdAt: Date.now(),
      dateKey: dateKey(),
      chapterId,
      subjectId: chapter.subjectId,
      score: Number(score) || 0,
      correct: Number(correct) || 0,
      total: Number(total) || 0,
    }
    await putRecord('chapters', updated)
    await putRecord('activities', activity)
    const next = {
      ...dataRef.current,
      chapters: dataRef.current.chapters.map((item) => (item.id === chapterId ? updated : item)),
      activities: [activity, ...dataRef.current.activities],
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const recordFeynman = useCallback(async ({ chapterId, score }) => {
    const chapter = dataRef.current.chapters.find((item) => item.id === chapterId)
    if (!chapter) return null
    return writeActivity({
      type: 'feynman',
      chapterId,
      subjectId: chapter.subjectId,
      score,
    })
  }, [writeActivity])

  const saveExamPredictions = useCallback(async (subjectId, result) => {
    const subject = dataRef.current.subjects.find((item) => item.id === subjectId)
    if (!subject) throw new Error('Matière introuvable.')
    const updated = {
      ...subject,
      examPredictions: result.predictions,
      examPredictionThemes: result.themes,
      examPredictionTips: result.conseils,
      examPredictionsAt: result.generatedAt || Date.now(),
    }
    await putRecord('subjects', updated)
    const next = {
      ...dataRef.current,
      subjects: dataRef.current.subjects.map((item) => (item.id === subjectId ? updated : item)),
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const addExercises = useCallback(async (chapterId, exercises) => {
    const chapter = dataRef.current.chapters.find((item) => item.id === chapterId)
    if (!chapter) throw new Error('Chapitre introuvable.')
    const updated = {
      ...chapter,
      exercises: [...(chapter.exercises || []), ...(exercises || [])],
    }
    await putRecord('chapters', updated)
    const next = {
      ...dataRef.current,
      chapters: dataRef.current.chapters.map((item) => (item.id === chapterId ? updated : item)),
    }
    setDataAndRef(next)
    return updated
  }, [setDataAndRef])

  const seedDemo = useCallback(async () => {
    const demo = buildDemoData()
    await putRecords('subjects', demo.subjects)
    await putRecords('chapters', demo.chapters)
    await putRecords('cards', demo.cards)
    await putRecords('activities', demo.activities)
    const next = {
      ...dataRef.current,
      subjects: [...dataRef.current.subjects, ...demo.subjects],
      chapters: [...dataRef.current.chapters, ...demo.chapters],
      cards: [...dataRef.current.cards, ...demo.cards],
      activities: [...demo.activities, ...dataRef.current.activities],
    }
    setDataAndRef(next)
    return demo
  }, [setDataAndRef])

  const exportBackup = useCallback((includeApiKey = false) => createBackup(dataRef.current, includeApiKey), [])

  const importBackup = useCallback(async (parsedBackup) => {
    if (!parsedBackup?.subjects || !parsedBackup?.chapters) {
      throw new Error('Sauvegarde invalide.')
    }
    const settings = {
      ...DEFAULT_SETTINGS,
      ...parsedBackup.settings,
      apiKey: parsedBackup.settings?.apiKey || dataRef.current.settings.apiKey || '',
      onboarded: true,
    }
    await replaceAllData({
      settings,
      subjects: parsedBackup.subjects,
      chapters: parsedBackup.chapters,
      cards: parsedBackup.cards || [],
      activities: parsedBackup.activities || [],
    })
    const next = {
      settings,
      subjects: parsedBackup.subjects,
      chapters: parsedBackup.chapters,
      cards: parsedBackup.cards || [],
      activities: parsedBackup.activities || [],
    }
    setDataAndRef(next)
    return next
  }, [setDataAndRef])

  const resetAll = useCallback(async () => {
    await clearAllData()
    const settings = { ...DEFAULT_SETTINGS }
    await saveSettingsRecord(settings)
    setDataAndRef({ settings, subjects: [], chapters: [], cards: [], activities: [] })
  }, [setDataAndRef])

  const promptInstall = useCallback(async () => {
    const event = installEventRef.current
    if (!event) {
      return { outcome: 'unavailable' }
    }
    event.prompt()
    const choice = await event.userChoice
    installEventRef.current = null
    setCanInstall(false)
    return choice
  }, [])

  const dueCards = useMemo(
    () => data.cards.filter((card) => isCardDue(card, now)),
    [data.cards, now],
  )

  const getSubject = useCallback((subjectId) => dataRef.current.subjects.find((item) => item.id === subjectId), [])
  const getChapter = useCallback((chapterId) => dataRef.current.chapters.find((item) => item.id === chapterId), [])

  const value = useMemo(() => ({
    ...data,
    settings: data.settings,
    loading,
    loadError,
    now,
    isOnline,
    toasts,
    dueCards,
    dueCount: dueCards.length,
    toast,
    dismissToast,
    refresh,
    updateSettings,
    createSubject,
    updateSubject,
    deleteSubject,
    createChapter,
    updateChapter,
    deleteChapter,
    importGeneratedChapter,
    addManualCards,
    deleteCard,
    addQcmErrorCard,
    reviewCard,
    markLessonDone,
    recordQuizResult,
    recordFeynman,
    saveExamPredictions,
    addExercises,
    seedDemo,
    exportBackup,
    importBackup,
    resetAll,
    canInstall,
    isInstalled,
    promptInstall,
    getSubject,
    getChapter,
  }), [
    data,
    loading,
    loadError,
    now,
    isOnline,
    toasts,
    dueCards,
    toast,
    dismissToast,
    refresh,
    updateSettings,
    createSubject,
    updateSubject,
    deleteSubject,
    createChapter,
    updateChapter,
    deleteChapter,
    importGeneratedChapter,
    addManualCards,
    deleteCard,
    addQcmErrorCard,
    reviewCard,
    markLessonDone,
    recordQuizResult,
    recordFeynman,
    saveExamPredictions,
    addExercises,
    seedDemo,
    exportBackup,
    importBackup,
    resetAll,
    canInstall,
    isInstalled,
    promptInstall,
    getSubject,
    getChapter,
  ])

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp doit être utilisé dans AppProvider.')
  return context
}

import { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  KeyRound,
  Loader2,
  PencilLine,
  Sparkles,
  Wand2,
} from 'lucide-react'
import Modal from './Modal'
import { useApp } from '../state/AppContext'
import { generateExercisesForChapter } from '../lib/gemini'
import { uid } from '../lib/utils'

export default function ExerciseModal({ open, onClose, subject, chapters = [], preferChapterId, onConfigureApi }) {
  const { settings, addExercises, toast, getChapter } = useApp()
  const [mode, setMode] = useState('ai')
  const [chapterId, setChapterId] = useState('')
  const [theme, setTheme] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [manual, setManual] = useState({ title: '', enonce: '', indice: '', corrige: '' })

  const sortedChapters = useMemo(
    () => [...chapters].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [chapters],
  )

  useEffect(() => {
    if (!open) return
    setMode('ai')
    setTheme('')
    setError('')
    setManual({ title: '', enonce: '', indice: '', corrige: '' })
    const preferred = preferChapterId && chapters.some((chapter) => chapter.id === preferChapterId)
      ? preferChapterId
      : sortedChapters[0]?.id || ''
    setChapterId(preferred)
  }, [open, preferChapterId, chapters, sortedChapters])

  const selectedChapter = chapters.find((chapter) => chapter.id === chapterId)

  const generate = async () => {
    setError('')
    if (!settings.apiKey) {
      setError('Ajoute ta clé API Gemini pour générer des exercices.')
      return
    }
    if (!selectedChapter) {
      setError('Choisis un chapitre.')
      return
    }
    setBusy(true)
    try {
      const exercises = await generateExercisesForChapter({
        apiKey: settings.apiKey,
        model: settings.model,
        chapter: selectedChapter,
        count: 4,
        theme,
      })
      await addExercises(selectedChapter.id, exercises)
      toast(`${exercises.length} exercices ajoutés à « ${selectedChapter.title} ».`, 'success')
      onClose?.()
    } catch (err) {
      console.error(err)
      setError(err?.message || 'La génération des exercices a échoué.')
    } finally {
      setBusy(false)
    }
  }

  const addManual = async () => {
    setError('')
    if (!manual.enonce.trim() || !manual.corrige.trim()) {
      setError('Renseigne au moins l’énoncé et le corrigé.')
      return
    }
    if (!selectedChapter) {
      setError('Choisis un chapitre.')
      return
    }
    setBusy(true)
    try {
      await addExercises(selectedChapter.id, [{
        id: uid('exo'),
        title: manual.title.trim() || 'Exercice',
        enonce: manual.enonce.trim(),
        indice: manual.indice.trim(),
        corrige: manual.corrige.trim(),
      }])
      toast('Exercice ajouté.', 'success')
      onClose?.()
    } catch (err) {
      setError(err?.message || 'Impossible d’ajouter cet exercice.')
    } finally {
      setBusy(false)
    }
  }

  const subjectName = subject?.name || 'cette matière'
  const noChapters = sortedChapters.length === 0

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Ajouter des exercices"
      subtitle={`Des TD pour t’entraîner en ${subjectName}.`}
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>Annuler</button>
          {mode === 'ai' ? (
            <button type="button" className="btn btn-primary" onClick={generate} disabled={busy || noChapters}>
              {busy ? <Loader2 size={18} className="spin" /> : <Sparkles size={18} />}
              {busy ? 'Génération…' : 'Générer avec l’IA'}
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={addManual} disabled={busy || noChapters}>
              {busy ? <Loader2 size={18} className="spin" /> : <PencilLine size={18} />}
              Ajouter l’exercice
            </button>
          )}
        </>
      )}
    >
      {noChapters ? (
        <div className="inline-alert inline-alert-error">
          <AlertCircle size={18} />
          <span>Crée d’abord un chapitre avant d’ajouter des exercices.</span>
        </div>
      ) : (
        <>
          <div className="segmented-control">
            <button type="button" className={mode === 'ai' ? 'is-active' : ''} onClick={() => { setMode('ai'); setError('') }}>
              <Wand2 size={17} /> Créer avec Gemini
            </button>
            <button type="button" className={mode === 'manual' ? 'is-active' : ''} onClick={() => { setMode('manual'); setError('') }}>
              <PencilLine size={17} /> Saisir à la main
            </button>
          </div>

          <label className="field">
            <span>Chapitre</span>
            <select value={chapterId} onChange={(event) => setChapterId(event.target.value)}>
              {sortedChapters.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>{chapter.title}</option>
              ))}
            </select>
          </label>

          {mode === 'ai' && (
            <>
              {!settings.apiKey && (
                <div className="inline-alert inline-alert-warning">
                  <KeyRound size={18} />
                  <div>
                    <strong>Clé API nécessaire</strong>
                    <p>La génération utilise Gemini. Ajoute ta clé gratuite pour continuer.</p>
                    <button
                      type="button"
                      className="btn btn-soft btn-small"
                      onClick={() => {
                        onClose?.()
                        onConfigureApi?.()
                      }}
                    >
                      Configurer la clé
                    </button>
                  </div>
                </div>
              )}
              <label className="field">
                <span>Notion à cibler <em>(facultatif)</em></span>
                <input
                  value={theme}
                  onChange={(event) => setTheme(event.target.value)}
                  placeholder="Ex. les calculs de pourcentage"
                />
              </label>
              <div className="info-banner">
                <Sparkles size={18} />
                <p>Gemini va produire 4 exercices progressifs avec indices et corrigés, ajoutés à « {selectedChapter?.title} ».</p>
              </div>
            </>
          )}

          {mode === 'manual' && (
            <div className="form-stack">
              <label className="field">
                <span>Titre</span>
                <input
                  value={manual.title}
                  onChange={(event) => setManual({ ...manual, title: event.target.value })}
                  placeholder="Ex. Exercice d’application"
                />
              </label>
              <label className="field">
                <span>Énoncé *</span>
                <textarea
                  rows={4}
                  value={manual.enonce}
                  onChange={(event) => setManual({ ...manual, enonce: event.target.value })}
                  placeholder="Écris la consigne complète…"
                />
              </label>
              <label className="field">
                <span>Indice <em>(facultatif)</em></span>
                <textarea
                  rows={2}
                  value={manual.indice}
                  onChange={(event) => setManual({ ...manual, indice: event.target.value })}
                  placeholder="Un petit coup de pouce…"
                />
              </label>
              <label className="field">
                <span>Corrigé *</span>
                <textarea
                  rows={4}
                  value={manual.corrige}
                  onChange={(event) => setManual({ ...manual, corrige: event.target.value })}
                  placeholder="La correction détaillée…"
                />
              </label>
            </div>
          )}

          {error && (
            <div className="inline-alert inline-alert-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
        </>
      )}
    </Modal>
  )
}

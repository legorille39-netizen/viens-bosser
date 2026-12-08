import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Brain,
  CalendarCheck,
  CalendarDays,
  Check,
  ChevronDown,
  Clock,
  GraduationCap,
  KeyRound,
  Layers,
  Lightbulb,
  Loader2,
  PencilRuler,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { generateExamPredictions } from '../lib/gemini'
import {
  countdownLabel,
  daysUntil,
  formatDateTime,
  parseDateKey,
  plural,
} from '../lib/utils'
import ApiSettingsModal from '../components/ApiSettingsModal'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

function longDate(value) {
  const date = parseDateKey(value)
  if (!date) return ''
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

export default function SubjectExam() {
  const { subjectId } = useParams()
  const {
    subjects,
    chapters,
    settings,
    updateSubject,
    saveExamPredictions,
    toast,
  } = useApp()

  const subject = subjects.find((item) => item.id === subjectId)
  const subjectChapters = useMemo(
    () => chapters.filter((chapter) => chapter.subjectId === subjectId),
    [chapters, subjectId],
  )

  const [dateValue, setDateValue] = useState(subject?.examDate?.slice(0, 10) || '')
  const [savingDate, setSavingDate] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [apiOpen, setApiOpen] = useState(false)
  const [expanded, setExpanded] = useState('')

  useEffect(() => {
    setDateValue(subject?.examDate?.slice(0, 10) || '')
  }, [subject?.id, subject?.examDate])

  if (!subject) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={GraduationCap}
          title="Matière introuvable"
          text="Cette matière a peut-être été supprimée."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  const days = subject.examDate ? daysUntil(subject.examDate) : null
  const predictions = subject.examPredictions || []
  const themes = subject.examPredictionThemes || []
  const tips = subject.examPredictionTips || []
  const chaptersWithLesson = subjectChapters.filter((chapter) => chapter.lessonDone).length
  const chaptersWithExercises = subjectChapters.filter((chapter) => (chapter.exercises || []).length).length

  const saveDate = async (event) => {
    event.preventDefault()
    setSavingDate(true)
    try {
      await updateSubject(subject.id, { examDate: dateValue || '' })
      toast(dateValue ? 'Date d’examen enregistrée dans ton agenda.' : 'Date d’examen retirée.', dateValue ? 'success' : 'info')
    } catch (err) {
      toast(err?.message || 'Impossible de modifier la date.', 'error')
    } finally {
      setSavingDate(false)
    }
  }

  const generate = async () => {
    if (!settings.apiKey) {
      setError('Ajoute ta clé API Gemini gratuite pour lancer l’anticipation.')
      setApiOpen(true)
      return
    }
    if (!subjectChapters.length) {
      setError('Crée ou importe au moins un chapitre avant de demander des prédictions.')
      return
    }
    setGenerating(true)
    setError('')
    try {
      const result = await generateExamPredictions({
        apiKey: settings.apiKey,
        model: settings.model,
        subject,
        chapters: subjectChapters,
        examDate: subject.examDate ? longDate(subject.examDate) : '',
      })
      await saveExamPredictions(subject.id, result)
      setExpanded(result.predictions[0]?.id || '')
      toast(`${result.predictions.length} questions d’examen anticipées.`, 'success')
    } catch (err) {
      console.error(err)
      setError(err?.message || 'La génération des prédictions a échoué. Réessaie.')
      if (err?.code === 'NO_KEY' || err?.code === 'NO_MODEL') setApiOpen(true)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="subject-subpage exam-page">
      <PageHeader
        title="Anticiper l’examen"
        eyebrow={subject.name}
        subtitle="Les questions probables, les corrigés et le plan pour y arriver."
        back
        backTo={`/matieres/${subject.id}`}
        actions={<SubjectIcon icon={subject.icon} color={subject.color} size="md" />}
      />

      <section className="exam-hero">
        <div className="exam-hero-main">
          <span className="pill pill-yellow"><Sparkles size={13} /> Prédictions d’examen</span>
          <h2>
            {subject.examDate
              ? `${countdownLabel(subject.examDate)}`
              : 'Ajoute une date, puis prépare le jour J.'}
          </h2>
          <p>
            {subject.examDate
              ? `Examen de ${subject.name} le ${longDate(subject.examDate)}. Chaque jour compte, mais la méthode compte encore plus.`
              : 'Gemini analyse tes chapitres, tes QCM et tes TD pour deviner ce qui a le plus de chances de tomber.'}
          </p>
          {subject.examDate && (
            <div className="exam-countdown">
              <div>
                <strong>{days !== null && days >= 0 ? `J-${days}` : 'J'}</strong>
                <span>{days !== null && days >= 0 ? 'jours restants' : 'examen passé'}</span>
              </div>
              <div className="exam-countdown-sep" />
              <div>
                <strong>{subjectChapters.length}</strong>
                <span>chapitres à couvrir</span>
              </div>
              <div className="exam-countdown-sep" />
              <div>
                <strong>{predictions.length}</strong>
                <span>questions anticipées</span>
              </div>
            </div>
          )}
        </div>
        <div className="exam-hero-side" aria-hidden="true">
          <span className="exam-hero-ring" />
          <span className="exam-hero-cap"><GraduationCap size={42} /></span>
          <span className="exam-hero-spark exam-hero-spark-one">✦</span>
          <span className="exam-hero-spark exam-hero-spark-two">✦</span>
        </div>
      </section>

      <form className="exam-date-card card" onSubmit={saveDate}>
        <div className="exam-date-head">
          <span className="exam-date-icon"><CalendarCheck size={21} /></span>
          <div>
            <strong>Date de l’examen</strong>
            <p>Elle apparaît dans ton agenda et dans le compte à rebours.</p>
          </div>
        </div>
        <div className="exam-date-row">
          <input
            type="date"
            value={dateValue}
            onChange={(event) => setDateValue(event.target.value)}
            aria-label="Date de l’examen"
          />
          <button type="submit" className="btn btn-primary" disabled={savingDate}>
            {savingDate ? <Loader2 size={17} className="spin" /> : <Check size={17} />}
            Enregistrer
          </button>
        </div>
      </form>

      {!subjectChapters.length ? (
        <EmptyState
          icon={Layers}
          title="Aucun chapitre à analyser"
          text="La prédiction a besoin de ton cours. Importe un PDF ou crée un chapitre, puis reviens ici."
          action={(
            <div className="button-row">
              <Link to={`/importer?subject=${subject.id}`} className="btn btn-primary">Importer un cours</Link>
              <Link to={`/matieres/${subject.id}`} className="btn btn-ghost">Retour à la matière</Link>
            </div>
          )}
        />
      ) : generating ? (
        <section className="exam-generating card" aria-live="polite">
          <span className="exam-generating-orb"><Brain size={30} /></span>
          <Loader2 size={20} className="spin" />
          <h2>Gemini lit tout ton cours…</h2>
          <p>Il croise les leçons, QCM, exercices et conseils pour estimer les questions les plus probables.</p>
          <div className="exam-generating-steps">
            <span className="is-done"><Check size={13} /> Chapitres rassemblés</span>
            <span className="is-current"><Loader2 size={13} className="spin" /> Analyse des notions</span>
            <span>Rédaction des corrigés</span>
          </div>
          <small>Cette étape peut prendre une à trois minutes. Garde l’onglet ouvert.</small>
        </section>
      ) : predictions.length ? (
        <>
          <section className="exam-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Target size={14} /> Ton radar</p>
                <h2>Questions les plus probables</h2>
              </div>
              <button type="button" className="btn btn-ghost btn-small" onClick={generate}>
                <Sparkles size={16} /> Relancer
              </button>
            </div>

            {subject.examPredictionsAt && (
              <p className="exam-generated-at">
                <Clock size={14} /> Analyse du {formatDateTime(subject.examPredictionsAt)}
              </p>
            )}

            <div className="prediction-list">
              {predictions.map((prediction, index) => {
                const isOpen = expanded === prediction.id
                const tone = prediction.probability >= 75 ? 'high' : prediction.probability >= 50 ? 'mid' : 'low'
                return (
                  <article key={prediction.id} className={`prediction-card card${isOpen ? ' is-open' : ''}`}>
                    <button
                      type="button"
                      className="prediction-head"
                      onClick={() => setExpanded(isOpen ? '' : prediction.id)}
                      aria-expanded={isOpen}
                    >
                      <span className="prediction-rank">{String(index + 1).padStart(2, '0')}</span>
                      <span className="prediction-title">
                        <span className="prediction-meta">
                          {prediction.type || 'Question de cours'}
                          {prediction.chapterTitle ? ` · ${prediction.chapterTitle}` : ''}
                        </span>
                        <strong>{prediction.question}</strong>
                      </span>
                      <span className={`prediction-prob tone-${tone}`}>
                        <strong>{prediction.probability}%</strong>
                        <small>probable</small>
                      </span>
                      <ChevronDown size={18} className={isOpen ? 'rotated' : ''} />
                    </button>
                    <div className="prediction-bar">
                      <span className={`tone-${tone}`} style={{ width: `${prediction.probability}%` }} />
                    </div>
                    {isOpen && (
                      <div className="prediction-body">
                        {prediction.corrige && (
                          <div className="prediction-block">
                            <span className="prediction-label"><GraduationCap size={15} /> Corrigé attendu</span>
                            <p>{prediction.corrige}</p>
                          </div>
                        )}
                        {prediction.conseils && (
                          <div className="prediction-block prediction-tip">
                            <span className="prediction-label"><Lightbulb size={15} /> Conseil de méthode</span>
                            <p>{prediction.conseils}</p>
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </section>

          {(themes.length > 0 || tips.length > 0) && (
            <section className="exam-section exam-prep-grid">
              {themes.length > 0 && (
                <div className="exam-themes card">
                  <div className="exam-themes-head">
                    <span className="exam-theme-icon"><Trophy size={20} /></span>
                    <div><h3>Thèmes à maîtriser</h3><p>Les passages qui reviennent.</p></div>
                  </div>
                  <div className="theme-chips">
                    {themes.map((theme, index) => <span key={`${theme}-${index}`}>{theme}</span>)}
                  </div>
                </div>
              )}
              {tips.length > 0 && (
                <div className="exam-tips card">
                  <div className="exam-themes-head">
                    <span className="exam-theme-icon tip"><Lightbulb size={20} /></span>
                    <div><h3>Conseils du coach</h3><p>Pour gagner des points le jour J.</p></div>
                  </div>
                  <ol className="exam-tip-list">
                    {tips.map((tip, index) => <li key={`${tip}-${index}`}>{tip}</li>)}
                  </ol>
                </div>
              )}
            </section>
          )}
        </>
      ) : (
        <section className="exam-start card">
          <span className="exam-start-icon"><Sparkles size={28} /></span>
          <h2>Prêt à voir l’examen avant l’examen ?</h2>
          <p>
            Gemini croise tous tes chapitres de {subject.name}, leurs leçons, QCM et exercices pour proposer
            les questions les plus plausibles — avec un corrigé et un conseil de méthode.
          </p>
          {!settings.apiKey && (
            <div className="inline-alert inline-alert-warning">
              <KeyRound size={18} />
              <span>Une clé Gemini gratuite est nécessaire. Elle reste sur ton téléphone.</span>
            </div>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={generate}>
            <Sparkles size={19} /> Anticiper mes questions
          </button>
          <div className="exam-start-meta">
            <span><Layers size={15} /> {plural(subjectChapters.length, 'chapitre')}</span>
            <span><GraduationCap size={15} /> {chaptersWithLesson} leçons lues</span>
            <span><PencilRuler size={15} /> {chaptersWithExercises} chapitres avec TD</span>
          </div>
        </section>
      )}

      {error && (
        <div className="inline-alert inline-alert-error" role="alert">
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      {subjectChapters.length > 0 && (
        <section className="exam-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><CalendarDays size={14} /> La dernière ligne droite</p>
              <h2>Ton plan de préparation</h2>
            </div>
          </div>
          <div className="exam-plan-grid">
            <div className="exam-plan-card card">
              <span className="exam-plan-number">01</span>
              <h3>Consolider</h3>
              <p>Termine les leçons non lues et fais les flashcards dues. On répare les fondations avant de courir.</p>
              <Link to={`/matieres/${subject.id}/flashcards`} className="text-link">Flashcards <ArrowRight size={14} /></Link>
            </div>
            <div className="exam-plan-card card">
              <span className="exam-plan-number">02</span>
              <h3>S’entraîner</h3>
              <p>QCM, exercices et prédictions. Corrige chaque erreur : c’est exactement là que tu gagnes des points.</p>
              <Link to={`/matieres/${subject.id}/exercices`} className="text-link">Exercices et TD <ArrowRight size={14} /></Link>
            </div>
            <div className="exam-plan-card card">
              <span className="exam-plan-number">03</span>
              <h3>Simuler</h3>
              <p>Choisis une question probable, prépare un plan au brouillon, puis rédige sans notes. Le test bat la relecture.</p>
              <span className="exam-plan-tag">Mode examen</span>
            </div>
          </div>
          <div className="exam-plan-progress card">
            <div>
              <strong>Couverture de la matière</strong>
              <p>{chaptersWithLesson} / {subjectChapters.length} leçons terminées · {predictions.length} questions anticipées</p>
            </div>
            <ProgressBar value={subjectChapters.length ? Math.round((chaptersWithLesson / subjectChapters.length) * 100) : 0} color={subject.color} height={8} />
          </div>
        </section>
      )}

      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />
    </div>
  )
}

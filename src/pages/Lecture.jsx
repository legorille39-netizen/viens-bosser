import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  ListChecks,
  PartyPopper,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { plural } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import ProgressBar from '../components/ProgressBar'
import RichText from '../components/RichText'

const LETTERS = ['A', 'B', 'C', 'D']

export default function Lecture() {
  const { chapterId } = useParams()
  const navigate = useNavigate()
  const { chapters, subjects, markLessonDone, toast } = useApp()
  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  const [index, setIndex] = useState(0)
  const [choices, setChoices] = useState({})
  const [validated, setValidated] = useState({})
  const [saving, setSaving] = useState(false)
  const [finished, setFinished] = useState(false)

  const steps = chapter?.lesson || []
  const step = steps[index]
  const progress = steps.length ? Math.round(((index + 1) / steps.length) * 100) : 0
  const answeredCount = Object.keys(validated).length
  const correctCount = useMemo(
    () => Object.entries(validated).filter(([stepIndex]) => {
      const target = steps[Number(stepIndex)]?.miniQuestion
      return target && choices[Number(stepIndex)] === target.answerIndex
    }).length,
    [validated, choices, steps],
  )

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={BookOpen}
          title="Chapitre introuvable"
          text="Cette leçon n’est plus disponible."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  if (!steps.length) {
    return (
      <div className="lecture-page">
        <header className="subpage-top">
          <button type="button" className="icon-btn" onClick={() => navigate(`/chapitre/${chapter.id}`)} aria-label="Retour au chapitre">
            <ArrowLeft size={21} />
          </button>
          <span className="subpage-subject">Leçon</span>
          <span className="subpage-spacer" />
        </header>
        <EmptyState
          icon={BookOpen}
          title="La leçon n’est pas encore écrite"
          text="Importe un cours ou ajoute du contenu à ce chapitre pour générer une leçon structurée."
          action={(
            <div className="button-row">
              <Link to={`/importer?subject=${chapter.subjectId}`} className="btn btn-primary">Importer un cours</Link>
              <Link to={`/chapitre/${chapter.id}`} className="btn btn-ghost">Retour au chapitre</Link>
            </div>
          )}
        />
      </div>
    )
  }

  const finishLesson = async () => {
    if (saving) return
    setSaving(true)
    try {
      if (!chapter.lessonDone) await markLessonDone(chapter.id)
      setFinished(true)
      toast('Leçon terminée. Belle avancée !', 'success')
    } catch (error) {
      console.error(error)
      toast('Impossible d’enregistrer la leçon. Réessaie.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (finished) {
    return (
      <div className="lecture-page">
        <section className="session-complete card">
          <div className="session-complete-icon"><PartyPopper size={42} /></div>
          <span className="pill pill-green"><Sparkles size={13} /> Leçon terminée</span>
          <h2>Une étape de plus dans ta mémoire.</h2>
          <p>
            {answeredCount > 0
              ? `${correctCount} bonne${correctCount > 1 ? 's' : ''} réponse${correctCount > 1 ? 's' : ''} sur ${answeredCount} question${answeredCount > 1 ? 's' : ''} éclair.`
              : 'La lecture seule ne suffit pas : teste-toi maintenant pour ancrer le cours.'}
          </p>
          <div className="session-result-row">
            <div className="session-result good"><strong>{steps.length}</strong><span>étapes lues</span></div>
            <div className="session-result easy"><strong>{answeredCount}</strong><span>questions</span></div>
            <div className="session-result again"><strong>{correctCount}</strong><span>bonnes réponses</span></div>
          </div>
          <div className="button-stack">
            <Link to={`/chapitre/${chapter.id}/qcm`} className="btn btn-primary btn-block btn-lg">
              <ListChecks size={19} /> Tester avec le QCM
            </Link>
            <Link to={`/chapitre/${chapter.id}/flashcards`} className="btn btn-soft btn-block">
              <CheckCircle2 size={18} /> Réviser les flashcards
            </Link>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => { setFinished(false); setIndex(0) }}>
              Relire la leçon
            </button>
          </div>
          <Link to={`/chapitre/${chapter.id}`} className="text-link">Retour au chapitre</Link>
        </section>
      </div>
    )
  }

  const selected = choices[index]
  const isValidated = Boolean(validated[index])
  const mini = step.miniQuestion

  return (
    <div className="lecture-page">
      <header className="subpage-top">
        <button type="button" className="icon-btn" onClick={() => navigate(`/chapitre/${chapter.id}`)} aria-label="Retour au chapitre">
          <ArrowLeft size={21} />
        </button>
        <span className="subpage-subject">
          <BookOpen size={15} /> Leçon
        </span>
        <span className="subpage-spacer" />
        {chapter.lessonDone && <span className="pill pill-green"><Check size={12} /> Lue</span>}
      </header>

      <div className="lecture-heading">
        <p className="eyebrow">{subject?.name || 'Ton cours'} · {plural(steps.length, 'étape')}</p>
        <h1>{chapter.title}</h1>
        <div className="lecture-progress-row">
          <ProgressBar value={progress} color={subject?.color} height={7} />
          <span>{index + 1}/{steps.length}</span>
        </div>
      </div>

      <div className="step-chips" role="tablist" aria-label="Étapes de la leçon">
        {steps.map((item, stepIndex) => (
          <button
            key={item.id || stepIndex}
            type="button"
            role="tab"
            aria-selected={stepIndex === index}
            className={`step-chip${stepIndex === index ? ' is-active' : ''}${validated[stepIndex] ? ' is-answered' : ''}`}
            onClick={() => setIndex(stepIndex)}
          >
            {stepIndex + 1}
          </button>
        ))}
      </div>

      <article className="lesson-card card">
        <div className="lesson-card-top">
          <span className="lesson-step">Étape {index + 1}</span>
          <span className="lesson-time">≈ {Math.max(2, Math.round((step.content?.split(/\s+/).length || 80) / 180))} min</span>
        </div>
        <h2>{step.title}</h2>
        <RichText text={step.content} />

        {step.keyPoint && (
          <div className="keypoint">
            <span><Lightbulb size={18} /></span>
            <div>
              <strong>À retenir</strong>
              <p>{step.keyPoint}</p>
            </div>
          </div>
        )}
      </article>

      {mini && (
        <section className={`mini-quiz card${isValidated ? ' is-validated' : ''}`}>
          <div className="mini-quiz-head">
            <span className="pill pill-violet"><Sparkles size={13} /> Question éclair</span>
            <span className="mini-quiz-count">1 question</span>
          </div>
          <h3>{mini.question}</h3>
          <div className="mini-options">
            {mini.choices.map((choice, choiceIndex) => {
              const isSelected = selected === choiceIndex
              const isCorrect = mini.answerIndex === choiceIndex
              let cls = 'mini-option'
              if (isSelected) cls += ' is-selected'
              if (isValidated && isCorrect) cls += ' is-correct'
              if (isValidated && isSelected && !isCorrect) cls += ' is-wrong'
              return (
                <button
                  key={`${choice}-${choiceIndex}`}
                  type="button"
                  className={cls}
                  disabled={isValidated}
                  onClick={() => setChoices((current) => ({ ...current, [index]: choiceIndex }))}
                >
                  <span className="mini-letter">{LETTERS[choiceIndex] || choiceIndex + 1}</span>
                  <span>{choice}</span>
                  {isValidated && isCorrect && <CheckCircle2 size={18} />}
                  {isValidated && isSelected && !isCorrect && <XCircle size={18} />}
                </button>
              )
            })}
          </div>
          {!isValidated ? (
            <button
              type="button"
              className="btn btn-soft btn-block btn-small"
              onClick={() => setValidated((current) => ({ ...current, [index]: true }))}
              disabled={selected === undefined}
            >
              Vérifier ma réponse
            </button>
          ) : (
            <div className={`mini-explanation${selected === mini.answerIndex ? ' is-correct' : ' is-wrong'}`}>
              <strong>
                {selected === mini.answerIndex ? 'Bien joué !' : `La bonne réponse était ${LETTERS[mini.answerIndex]}.`}
              </strong>
              <p>{mini.explanation}</p>
            </div>
          )}
        </section>
      )}

      <div className="lecture-nav">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          disabled={index === 0}
        >
          <ChevronLeft size={18} /> Précédent
        </button>
        {index < steps.length - 1 ? (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIndex((value) => Math.min(steps.length - 1, value + 1))}
          >
            Étape suivante <ChevronRight size={18} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={finishLesson}
            disabled={saving}
          >
            {saving ? 'Enregistrement…' : chapter.lessonDone ? 'Terminer la révision' : 'Marquer comme lue'}
            <Check size={18} />
          </button>
        )}
      </div>

      <div className="lecture-footnote">
        <Lightbulb size={15} />
        <span>Tu peux revenir sur n’importe quelle étape à tout moment.</span>
      </div>
    </div>
  )
}

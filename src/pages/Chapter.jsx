import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Clock,
  GraduationCap,
  Headphones,
  Layers,
  Lightbulb,
  ListChecks,
  Mic,
  Network,
  PencilRuler,
  Plus,
  Sparkles,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  cardsForChapter,
  dueCards,
  formatMinutes,
  plural,
  withAlpha,
} from '../lib/utils'
import ApiSettingsModal from '../components/ApiSettingsModal'
import EmptyState from '../components/EmptyState'
import ExerciseItem from '../components/ExerciseItem'
import ExerciseModal from '../components/ExerciseModal'
import ProgressBar from '../components/ProgressBar'
import RichText from '../components/RichText'
import SubjectIcon from '../components/SubjectIcon'

export default function Chapter() {
  const { chapterId } = useParams()
  const navigate = useNavigate()
  const { subjects, chapters, cards, settings, now, toast } = useApp()
  const [exerciseOpen, setExerciseOpen] = useState(false)
  const [apiOpen, setApiOpen] = useState(false)
  const [showAllExercises, setShowAllExercises] = useState(false)

  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  const chapterCards = useMemo(
    () => cardsForChapter(cards, chapterId),
    [cards, chapterId],
  )
  const due = dueCards(chapterCards, now).length
  const qcm = chapter?.qcm || []
  const lesson = chapter?.lesson || []
  const fiches = chapter?.fiches || []
  const exercises = chapter?.exercises || []
  const examTips = chapter?.examTips || []
  const branches = chapter?.mindmap?.branches || []
  const bestScore = chapter?.qcmStats?.bestScore || 0

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={BookOpen}
          title="Chapitre introuvable"
          text="Ce chapitre a peut-être été supprimé ou déplacé."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  const tools = [
    {
      id: 'lesson',
      to: `/chapitre/${chapter.id}/lecon`,
      icon: BookOpen,
      tone: 'violet',
      title: 'La leçon',
      meta: lesson.length ? `${plural(lesson.length, 'étape')} · ${formatMinutes(chapter.estimatedMinutes || lesson.length * 4)}` : 'Pas encore de leçon',
      status: chapter.lessonDone ? 'Terminée' : 'À lire',
      statusTone: chapter.lessonDone ? 'green' : 'violet',
    },
    {
      id: 'qcm',
      to: `/chapitre/${chapter.id}/qcm`,
      icon: ListChecks,
      tone: 'pink',
      title: 'QCM',
      meta: qcm.length ? plural(qcm.length, 'question') : 'Pas encore de QCM',
      status: chapter.qcmStats?.attempts ? `Meilleur : ${bestScore} %` : 'S’entraîner',
      statusTone: bestScore >= 75 ? 'green' : bestScore >= 50 ? 'yellow' : 'pink',
    },
    {
      id: 'flashcards',
      to: `/chapitre/${chapter.id}/flashcards`,
      icon: Layers,
      tone: 'green',
      title: 'Flashcards',
      meta: plural(chapterCards.length, 'carte'),
      status: due ? `${due} à revoir` : chapterCards.length ? 'À jour' : 'Aucune carte',
      statusTone: due ? 'pink' : 'green',
    },
    {
      id: 'mindmap',
      to: `/chapitre/${chapter.id}/mindmap`,
      icon: Network,
      tone: 'blue',
      title: 'Mindmap',
      meta: branches.length ? plural(branches.length, 'branche') : 'Pas encore de carte',
      status: 'Visuelle',
      statusTone: 'blue',
    },
    {
      id: 'podcast',
      to: `/chapitre/${chapter.id}/podcast`,
      icon: Headphones,
      tone: 'yellow',
      title: 'Podcast',
      meta: chapter.podcast?.estimatedMinutes ? formatMinutes(chapter.podcast.estimatedMinutes) : 'Version audio',
      status: chapter.podcast?.script ? 'À écouter' : 'Indisponible',
      statusTone: chapter.podcast?.script ? 'yellow' : 'neutral',
    },
    {
      id: 'feynman',
      to: `/chapitre/${chapter.id}/feynman`,
      icon: Mic,
      tone: 'orange',
      title: 'Test Feynman',
      meta: 'Explique avec tes mots',
      status: 'Coach IA',
      statusTone: 'orange',
    },
  ]

  const primaryHref = due
    ? `/chapitre/${chapter.id}/flashcards`
    : lesson.length && !chapter.lessonDone
      ? `/chapitre/${chapter.id}/lecon`
      : qcm.length
        ? `/chapitre/${chapter.id}/qcm`
        : `/chapitre/${chapter.id}/flashcards`

  return (
    <div className="chapter-page">
      <header className="subpage-top">
        <button
          type="button"
          className="icon-btn"
          onClick={() => navigate(`/matieres/${chapter.subjectId}`)}
          aria-label="Retour à la matière"
        >
          <ArrowLeft size={21} />
        </button>
        <span className="subpage-subject">
          <SubjectIcon icon={subject?.icon} color={subject?.color} size="sm" />
          {subject?.name || 'Matière'}
        </span>
        <span className="subpage-spacer" />
      </header>

      <section
        className="chapter-hero"
        style={{
          '--subject': subject?.color || '#8b5cf6',
          background: `radial-gradient(circle at 92% -8%, ${withAlpha(subject?.color || '#8b5cf6', 0.5)}, transparent 46%), linear-gradient(145deg, #24133d 0%, #150c24 55%, #0d0717 100%)`,
        }}
      >
        <div className="chapter-hero-glow" aria-hidden="true" />
        <div className="chapter-hero-badges">
          <span className="pill pill-subject">Chapitre</span>
          {chapter.sourceName && <span className="chapter-source">{chapter.sourceName}</span>}
        </div>
        <h1>{chapter.title}</h1>
        <p className="chapter-hero-summary">
          {chapter.summary || 'Un chapitre tout neuf. Ajoute une leçon, des cartes ou des exercices pour le faire vivre.'}
        </p>

        <div className="chapter-hero-stats">
          <div>
            <strong>{chapterCards.length}</strong>
            <span>cartes</span>
          </div>
          <div>
            <strong>{qcm.length}</strong>
            <span>QCM</span>
          </div>
          <div>
            <strong>{exercises.length}</strong>
            <span>exercices</span>
          </div>
          <div>
            <strong>{chapter.estimatedMinutes || 10}</strong>
            <span>minutes</span>
          </div>
        </div>

        <div className="chapter-hero-bottom">
          <div className="chapter-hero-progress">
            <span>
              {due > 0
                ? `${due} carte${due > 1 ? 's' : ''} à revoir maintenant`
                : chapter.lessonDone
                  ? 'Leçon lue · prêt pour la suite'
                  : 'Commence par la leçon'}
            </span>
            <Link to={primaryHref} className="btn btn-dark btn-small">
              {due ? 'Réviser' : chapter.lessonDone ? 'S’entraîner' : 'Commencer'}
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      <section className="chapter-tools-section" aria-label="Supports du chapitre">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><Sparkles size={14} /> Tous les supports</p>
            <h2>Choisis ton format</h2>
          </div>
        </div>
        <div className="chapter-tool-grid">
          {tools.map((tool) => {
            const Icon = tool.icon
            return (
              <Link key={tool.id} to={tool.to} className={`chapter-tool chapter-tool-${tool.tone}`}>
                <span className="chapter-tool-icon"><Icon size={22} /></span>
                <span className="chapter-tool-body">
                  <strong>{tool.title}</strong>
                  <small>{tool.meta}</small>
                </span>
                <span className={`chapter-tool-status tone-${tool.statusTone}`}>{tool.status}</span>
                <ChevronRight size={17} className="chapter-tool-arrow" />
              </Link>
            )
          })}
        </div>
      </section>

      {fiches.length > 0 && (
        <section className="subject-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><BookOpen size={14} /> Avant le contrôle</p>
              <h2>Fiches éclair</h2>
            </div>
            <span className="section-hint">{fiches.length} fiches</span>
          </div>
          <div className="fiches-grid">
            {fiches.map((fiche, index) => (
              <article key={`${fiche.title}-${index}`} className="fiche-card card">
                <span className="fiche-number">{String(index + 1).padStart(2, '0')}</span>
                <h3>{fiche.title}</h3>
                <RichText text={fiche.content} />
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="subject-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><PencilRuler size={14} /> Entraînement</p>
            <h2>Exercices et TD</h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-small"
            onClick={() => setExerciseOpen(true)}
          >
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {exercises.length > 0 ? (
          <>
            <div className="exercise-list">
              {(showAllExercises ? exercises : exercises.slice(0, 4)).map((exercise, index) => (
                <ExerciseItem
                  key={exercise.id || index}
                  exercise={exercise}
                  index={index}
                />
              ))}
            </div>
            {exercises.length > 4 && (
              <button
                type="button"
                className="btn btn-ghost btn-block btn-small"
                onClick={() => setShowAllExercises((value) => !value)}
              >
                {showAllExercises ? 'Réduire' : `Voir les ${exercises.length - 4} autres exercices`}
              </button>
            )}
          </>
        ) : (
          <div className="exercise-empty card">
            <span><PencilRuler size={24} /></span>
            <div>
              <h3>Pas encore d’exercices</h3>
              <p>Génère des TD sur ce chapitre avec Gemini ou saisis un exercice à la main.</p>
            </div>
            <button type="button" className="btn btn-soft btn-small" onClick={() => setExerciseOpen(true)}>
              <Plus size={16} /> Ajouter
            </button>
          </div>
        )}
      </section>

      {examTips.length > 0 && (
        <section className="subject-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><GraduationCap size={14} /> Le jour J</p>
              <h2>Conseils d’examen</h2>
            </div>
          </div>
          <div className="chapter-tips">
            {examTips.map((tip, index) => (
              <div key={`${tip}-${index}`} className="chapter-tip">
                <span className="chapter-tip-number">{index + 1}</span>
                <p>{tip}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="chapter-next card">
        <span className="chapter-next-icon"><Lightbulb size={22} /></span>
        <div>
          <strong>La mémoire aime les rappels courts</strong>
          <p>
            {due > 0
              ? `${due} carte${due > 1 ? 's' : ''} t’attendent. Cinq minutes maintenant valent mieux qu’une heure demain.`
              : 'Reviens demain : tes prochaines cartes arriveront au bon moment pour ancrer le cours.'}
          </p>
        </div>
        <Link to="/reviser/session" className="btn btn-soft btn-small">
          Réviser <ArrowRight size={16} />
        </Link>
      </section>

      <div className="subject-footnote">
        <Clock size={15} />
        <span>
          {settings.name ? `${settings.name}, ` : ''}
          ce chapitre fait partie de {subject?.name || 'ta matière'}.
        </span>
      </div>

      <ExerciseModal
        open={exerciseOpen}
        onClose={() => setExerciseOpen(false)}
        subject={subject}
        chapters={[chapter]}
        preferChapterId={chapter.id}
        onConfigureApi={() => setApiOpen(true)}
      />
      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />
    </div>
  )
}

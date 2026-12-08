import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, HelpCircle, ListChecks, Trophy } from 'lucide-react'
import { useApp } from '../state/AppContext'
import EmptyState from '../components/EmptyState'
import QuizRunner from '../components/QuizRunner'

export default function Qcm() {
  const { chapterId } = useParams()
  const { chapters, subjects } = useApp()
  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={HelpCircle}
          title="Chapitre introuvable"
          text="Ce QCM n’est plus disponible."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  const questions = chapter.qcm || []
  const stats = chapter.qcmStats || {}

  return (
    <div className="qcm-page">
      <header className="subpage-top">
        <Link to={`/chapitre/${chapter.id}`} className="icon-btn" aria-label="Retour au chapitre">
          <ArrowLeft size={21} />
        </Link>
        <span className="subpage-subject"><ListChecks size={15} /> QCM</span>
        <span className="subpage-spacer" />
        {stats.attempts > 0 && (
          <span className="pill pill-yellow"><Trophy size={12} /> {stats.bestScore} %</span>
        )}
      </header>

      <div className="quiz-page-head">
        <p className="eyebrow">{subject?.name || 'Entraînement'} · {questions.length} questions</p>
        <h1>{chapter.title}</h1>
        <p className="page-subtitle">
          Une seule bonne réponse par question. Chaque erreur rejoint automatiquement tes flashcards.
        </p>
        {stats.attempts > 0 && (
          <div className="quiz-stats-row">
            <span><strong>{stats.attempts}</strong> tentative{stats.attempts > 1 ? 's' : ''}</span>
            <span><strong>{stats.bestScore} %</strong> meilleur score</span>
            <span><strong>{stats.lastScore ?? '—'} %</strong> dernière</span>
          </div>
        )}
      </div>

      <QuizRunner chapter={chapter} questions={questions} title="QCM du chapitre" />
    </div>
  )
}

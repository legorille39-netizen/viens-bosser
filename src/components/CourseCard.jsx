import { Link } from 'react-router-dom'
import { ChevronRight, Clock, Layers, Sparkles } from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  cardsForChapter,
  chapterProgress,
  dueCards,
  formatMinutes,
} from '../lib/utils'
import ProgressBar from './ProgressBar'
import SubjectIcon from './SubjectIcon'

export default function CourseCard({ chapter, showSubject = true, compact = false }) {
  const { subjects, cards, now } = useApp()
  const subject = subjects.find((item) => item.id === chapter.subjectId)
  const chapterCards = cardsForChapter(cards, chapter.id)
  const due = dueCards(chapterCards, now).length
  const progress = chapterProgress(chapter, cards)

  return (
    <Link
      to={`/chapitre/${chapter.id}`}
      className={`course-card${compact ? ' is-compact' : ''}`}
      style={{ '--subject': subject?.color || '#8b5cf6' }}
    >
      <div className="course-card-top">
        <SubjectIcon icon={subject?.icon} color={subject?.color} size={compact ? 'sm' : 'md'} />
        <div className="course-card-title-wrap">
          <h3>{chapter.title}</h3>
          {showSubject && <p className="course-subject">{subject?.name || 'Matière'}</p>}
        </div>
        {due > 0 ? (
          <span className="pill pill-due">{due} due{due > 1 ? 's' : ''}</span>
        ) : progress >= 100 ? (
          <span className="pill pill-green"><Sparkles size={12} /> Prêt</span>
        ) : (
          <ChevronRight size={19} className="muted-icon" />
        )}
      </div>
      {!compact && (
        <>
          {chapter.summary && <p className="course-summary">{chapter.summary}</p>}
          <div className="course-meta">
            <span><Layers size={14} /> {chapterCards.length} carte{chapterCards.length > 1 ? 's' : ''}</span>
            <span><Clock size={14} /> {formatMinutes(chapter.estimatedMinutes || chapter.lesson?.length * 4 || 10)}</span>
          </div>
        </>
      )}
      <div className="course-progress-row">
        <ProgressBar value={progress} color={subject?.color} height={compact ? 5 : 7} />
        <span>{progress} %</span>
      </div>
    </Link>
  )
}

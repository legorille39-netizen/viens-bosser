import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Layers, Sparkles, Upload } from 'lucide-react'
import { useApp } from '../state/AppContext'
import { cardsForChapter, dueCards } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import FlashcardSession from '../components/FlashcardSession'

export default function ChapterFlashcards() {
  const { chapterId } = useParams()
  const { chapters, subjects, cards, now } = useApp()
  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={Layers}
          title="Chapitre introuvable"
          text="Ces flashcards ne sont plus disponibles."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  const chapterCards = cardsForChapter(cards, chapter.id)
  const due = dueCards(chapterCards, now)
  const sessionCards = due.length ? due : chapterCards
  const subtitle = due.length
    ? `${due.length} carte${due.length > 1 ? 's' : ''} à revoir aujourd’hui`
    : chapterCards.length
      ? 'Tout est à jour — révision libre de toutes les cartes'
      : ''

  if (!chapterCards.length) {
    return (
      <div className="flashcards-page">
        <header className="subpage-top">
          <Link to={`/chapitre/${chapter.id}`} className="icon-btn" aria-label="Retour au chapitre">
            <ArrowLeft size={21} />
          </Link>
          <span className="subpage-subject"><Layers size={15} /> Flashcards</span>
          <span className="subpage-spacer" />
        </header>
        <EmptyState
          icon={Layers}
          title="Aucune carte pour l’instant"
          text="Importe un cours pour générer des flashcards, ou entraîne-toi avec les QCM : les erreurs deviendront des cartes."
          action={(
            <div className="button-row">
              <Link to={`/importer?subject=${chapter.subjectId}`} className="btn btn-primary">
                <Upload size={18} /> Importer un cours
              </Link>
              <Link to={`/chapitre/${chapter.id}/qcm`} className="btn btn-ghost">
                <Sparkles size={17} /> Faire le QCM
              </Link>
            </div>
          )}
        />
      </div>
    )
  }

  return (
    <div className="flashcards-page">
      <header className="subpage-top">
        <Link to={`/chapitre/${chapter.id}`} className="icon-btn" aria-label="Retour au chapitre">
          <ArrowLeft size={21} />
        </Link>
        <span className="subpage-subject"><Layers size={15} /> Flashcards</span>
        <span className="subpage-spacer" />
        <span className="pill pill-violet">{chapterCards.length} cartes</span>
      </header>

      <div className="quiz-page-head">
        <p className="eyebrow">{subject?.name || 'Révision'} · {chapter.title}</p>
        <h1>Cartes à réviser</h1>
      </div>

      <FlashcardSession
        cards={sessionCards}
        title={`Flashcards · ${chapter.title}`}
        subtitle={subtitle}
        finishHref={`/chapitre/${chapter.id}`}
        finishLabel="Retour au chapitre"
      />
    </div>
  )
}

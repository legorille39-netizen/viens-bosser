import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Layers,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  cardsForChapter,
  cardsForSubject,
  dueCards,
  isCardMastered,
  plural,
  withAlpha,
} from '../lib/utils'
import EmptyState from '../components/EmptyState'
import FlashcardSession from '../components/FlashcardSession'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

export default function SubjectFlashcards() {
  const { subjectId } = useParams()
  const { subjects, chapters, cards, now } = useApp()
  const [sessionCards, setSessionCards] = useState(null)

  const subject = subjects.find((item) => item.id === subjectId)
  const subjectChapters = useMemo(
    () => chapters.filter((chapter) => chapter.subjectId === subjectId),
    [chapters, subjectId],
  )
  const subjectCards = useMemo(
    () => cardsForSubject(cards, subjectId),
    [cards, subjectId],
  )
  const due = dueCards(subjectCards, now)
  const mastered = subjectCards.filter(isCardMastered).length

  if (!subject) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={Layers}
          title="Matière introuvable"
          text="Cette matière a peut-être été supprimée."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  if (sessionCards) {
    return (
      <div className="subject-subpage">
        <PageHeader
          title="Session de flashcards"
          eyebrow={subject.name}
          subtitle={`${sessionCards.length} carte${sessionCards.length > 1 ? 's' : ''} dans cette session.`}
          back
          backTo={`/matieres/${subject.id}/flashcards`}
        />
        <FlashcardSession
          cards={sessionCards}
          title={`Flashcards · ${subject.name}`}
          subtitle="Rappelle-toi avant de retourner la carte."
          finishHref={`/matieres/${subject.id}/flashcards`}
          finishLabel="Retour aux flashcards"
        />
      </div>
    )
  }

  return (
    <div className="subject-subpage">
      <PageHeader
        title="Flashcards"
        eyebrow={subject.name}
        subtitle="Le rappel actif, la méthode qui fait vraiment tenir un cours."
        back
        backTo={`/matieres/${subject.id}`}
        actions={<SubjectIcon icon={subject.icon} color={subject.color} size="md" />}
      />

      {!subjectCards.length ? (
        <EmptyState
          icon={Layers}
          title="Aucune carte dans cette matière"
          text="Importe un cours ou fais un QCM : chaque erreur devient une carte à revoir au bon moment."
          action={(
            <div className="button-row">
              <Link to={`/importer?subject=${subject.id}`} className="btn btn-primary">Importer un cours</Link>
              <Link to={`/matieres/${subject.id}`} className="btn btn-ghost">Voir la matière</Link>
            </div>
          )}
        />
      ) : (
        <>
          <section
            className="flash-subject-hero card"
            style={{
              '--subject': subject.color,
              background: `radial-gradient(circle at 100% 0%, ${withAlpha(subject.color, 0.32)}, transparent 55%), var(--surface)`,
            }}
          >
            <div className="flash-hero-top">
              <span className="pill" style={{ background: withAlpha(subject.color, 0.16), color: subject.color }}>
                <Layers size={13} /> {plural(subjectCards.length, 'carte')}
              </span>
              <span className="flash-mastered"><Trophy size={15} /> {mastered} maîtrisées</span>
            </div>
            <h2>{due.length ? `${due.length} carte${due.length > 1 ? 's' : ''} t’attendent` : 'Tout est à jour'}</h2>
            <p>
              {due.length
                ? 'Une session courte suffit pour renforcer les notions du jour.'
                : 'Tu peux quand même faire une révision libre de toutes les cartes.'}
            </p>
            <div className="flash-hero-progress">
              <ProgressBar value={subjectCards.length ? Math.round((mastered / subjectCards.length) * 100) : 0} color={subject.color} height={8} />
              <span>{subjectCards.length ? Math.round((mastered / subjectCards.length) * 100) : 0} % maîtrisé</span>
            </div>
            <div className="button-row">
              {due.length > 0 && (
                <button type="button" className="btn btn-primary" onClick={() => setSessionCards(due)}>
                  <Play size={18} fill="currentColor" /> Réviser les {due.length} dues
                </button>
              )}
              <button type="button" className="btn btn-ghost" onClick={() => setSessionCards(subjectCards)}>
                <Sparkles size={17} /> Toutes les cartes
              </button>
            </div>
          </section>

          <section className="subject-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Layers size={14} /> Par chapitre</p>
                <h2>Ton programme en cartes</h2>
              </div>
            </div>
            <div className="flash-chapter-list">
              {subjectChapters.map((chapter) => {
                const chapterCards = cardsForChapter(cards, chapter.id)
                if (!chapterCards.length) return null
                const chapterDue = dueCards(chapterCards, now).length
                const chapterMastered = chapterCards.filter(isCardMastered).length
                const percent = Math.round((chapterMastered / chapterCards.length) * 100)
                return (
                  <div key={chapter.id} className="flash-chapter-row card">
                    <div className="flash-chapter-main">
                      <span className="flash-chapter-icon" style={{ color: subject.color, background: withAlpha(subject.color, 0.14) }}>
                        <Layers size={19} />
                      </span>
                      <div>
                        <strong>{chapter.title}</strong>
                        <p>{plural(chapterCards.length, 'carte')} · {chapterMastered} maîtrisées</p>
                        <div className="flash-chapter-progress">
                          <ProgressBar value={percent} color={subject.color} height={5} />
                          <span>{percent} %</span>
                        </div>
                      </div>
                    </div>
                    <div className="flash-chapter-actions">
                      {chapterDue > 0 && <span className="pill pill-due">{chapterDue} due{chapterDue > 1 ? 's' : ''}</span>}
                      <Link to={`/chapitre/${chapter.id}/flashcards`} className="icon-btn" aria-label={`Réviser ${chapter.title}`}>
                        <ArrowRight size={19} />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
            {!subjectChapters.some((chapter) => cardsForChapter(cards, chapter.id).length) && (
              <div className="inline-alert inline-alert-warning">
                <CheckCircle2 size={18} />
                <span>Les cartes existent mais ne sont liées à aucun chapitre affiché.</span>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}

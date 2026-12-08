import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Flame,
  Layers,
  Play,
  Sparkles,
  Zap,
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
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

export default function FlashcardsHub() {
  const { subjects, chapters, cards, now } = useApp()

  const due = dueCards(cards, now)
  const mastered = cards.filter(isCardMastered).length
  const masteryRate = cards.length ? Math.round((mastered / cards.length) * 100) : 0

  const dueChapters = useMemo(() => chapters
    .map((chapter) => ({
      ...chapter,
      subject: subjects.find((subject) => subject.id === chapter.subjectId),
      chapterCards: cardsForChapter(cards, chapter.id),
    }))
    .filter((chapter) => chapter.chapterCards.some((card) => dueCards([card], now).length))
    .map((chapter) => ({ ...chapter, due: dueCards(chapter.chapterCards, now).length }))
    .sort((a, b) => b.due - a.due)
    .slice(0, 4), [chapters, subjects, cards, now])

  return (
    <div className="hub-page">
      <PageHeader
        title="Flashcards"
        eyebrow="Rappel actif"
        subtitle="La petite séance qui change tout. Réponds de mémoire, puis retourne la carte."
        back
        backTo="/reviser"
        actions={(
          <Link to="/reviser/session?mode=all" className="btn btn-soft btn-small">
            <Layers size={16} /> Toutes
          </Link>
        )}
      />

      {!cards.length ? (
        <EmptyState
          icon={Layers}
          title="Aucune flashcard pour l’instant"
          text="Importe un cours pour générer tes cartes, ou fais un QCM : chaque erreur devient une carte à revoir."
          action={<Link to="/importer" className="btn btn-primary"><Sparkles size={18} /> Importer un cours</Link>}
        />
      ) : (
        <>
          <section className="hub-hero hub-hero-green">
            <div className="hub-hero-top">
              <span className="pill pill-green"><Zap size={13} /> Mémoire active</span>
              <span className="hub-hero-fraction">{masteryRate} % maîtrisé</span>
            </div>
            <h2>
              {due.length
                ? `${due.length} carte${due.length > 1 ? 's' : ''} à réveiller aujourd’hui.`
                : 'Tout est à jour, ton futur toi te remercie.'}
            </h2>
            <p>
              {due.length
                ? 'Une carte due n’est pas une punition : c’est le moment exact où le rappel rapporte le plus.'
                : 'Tu peux faire une révision libre ou attendre que la prochaine carte arrive.'}
            </p>
            <div className="flash-hub-actions">
              {due.length ? (
                <Link to="/reviser/session" className="btn btn-primary btn-lg">
                  <Play size={18} fill="currentColor" />
                  Réviser {due.length} dues
                </Link>
              ) : (
                <span className="btn btn-primary btn-lg is-disabled" aria-disabled="true">
                  <Play size={18} fill="currentColor" />
                  Aucune carte due
                </span>
              )}
              <Link to="/reviser/session?mode=all" className="btn btn-ghost">
                Révision libre
              </Link>
            </div>
            <div className="hub-hero-progress">
              <ProgressBar value={masteryRate} color="var(--green)" height={9} />
              <span>{mastered}/{cards.length} maîtrisées</span>
            </div>
          </section>

          {dueChapters.length > 0 && (
            <section className="hub-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><Flame size={14} /> À revoir maintenant</p>
                  <h2>Ça arrive bientôt à échéance</h2>
                </div>
                <span className="section-hint">{due.length} cartes</span>
              </div>
              <div className="due-mini-grid">
                {dueChapters.map((chapter) => (
                  <Link key={chapter.id} to={`/chapitre/${chapter.id}/flashcards`} className="due-mini-card card">
                    <span
                      className="due-mini-icon"
                      style={{ color: chapter.subject?.color, background: withAlpha(chapter.subject?.color || '#8b5cf6', 0.14) }}
                    >
                      <Layers size={19} />
                    </span>
                    <span className="due-mini-body">
                      <strong>{chapter.title}</strong>
                      <small>{chapter.subject?.name || 'Matière'}</small>
                    </span>
                    <span className="pill pill-due">{chapter.due}</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="hub-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Brain size={14} /> Tes paquets</p>
                <h2>Par matière</h2>
              </div>
            </div>
            <div className="deck-grid">
              {subjects.map((subject) => {
                const subjectCards = cardsForSubject(cards, subject.id)
                if (!subjectCards.length) return null
                const subjectDue = dueCards(subjectCards, now).length
                const subjectMastered = subjectCards.filter(isCardMastered).length
                const percent = Math.round((subjectMastered / subjectCards.length) * 100)
                return (
                  <Link
                    key={subject.id}
                    to={`/matieres/${subject.id}/flashcards`}
                    className="deck-card card"
                    style={{
                      '--subject': subject.color,
                      background: `radial-gradient(circle at 100% 0%, ${withAlpha(subject.color, 0.18)}, transparent 55%), var(--surface)`,
                    }}
                  >
                    <div className="deck-card-top">
                      <SubjectIcon icon={subject.icon} color={subject.color} size="md" />
                      {subjectDue > 0 ? (
                        <span className="pill pill-due">{subjectDue} due{subjectDue > 1 ? 's' : ''}</span>
                      ) : (
                        <span className="pill pill-green"><CheckCircle2 size={12} /> À jour</span>
                      )}
                    </div>
                    <h3>{subject.name}</h3>
                    <p>{plural(subjectCards.length, 'carte')} · {subjectMastered} maîtrisées</p>
                    <div className="deck-progress">
                      <ProgressBar value={percent} color={subject.color} height={6} />
                      <span>{percent} %</span>
                    </div>
                    <span className="deck-link">Ouvrir le paquet <ArrowRight size={15} /></span>
                  </Link>
                )
              })}
            </div>
          </section>
        </>
      )}
    </div>
  )
}

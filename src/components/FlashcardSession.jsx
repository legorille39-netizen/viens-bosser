import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Brain,
  Check,
  ChevronLeft,
  Flame,
  Layers,
  PartyPopper,
  RotateCcw,
  Sparkles,
  ThumbsUp,
  Zap,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { nextIntervalPreview } from '../lib/utils'
import EmptyState from './EmptyState'
import ProgressBar from './ProgressBar'

export default function FlashcardSession({
  cards = [],
  title = 'Flashcards',
  subtitle = '',
  finishHref = '/reviser',
  finishLabel = 'Retour aux révisions',
}) {
  const { reviewCard, toast } = useApp()
  const [sessionCards] = useState(() => cards)
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [busy, setBusy] = useState(false)
  const [complete, setComplete] = useState(sessionCards.length === 0)
  const [results, setResults] = useState({ again: 0, good: 0, easy: 0 })

  const current = sessionCards[index]
  const progress = sessionCards.length ? Math.round((index / sessionCards.length) * 100) : 0

  const cardMeta = useMemo(() => {
    if (!current) return ''
    if ((current.repetitions || 0) === 0) return 'Nouvelle carte'
    return `Déjà revue ${current.totalReviews || 1} fois`
  }, [current])

  const rate = async (rating) => {
    if (!current || busy) return
    setBusy(true)
    try {
      await reviewCard(current.id, rating)
      const nextResults = { ...results, [rating]: results[rating] + 1 }
      setResults(nextResults)
      if (index >= sessionCards.length - 1) {
        setComplete(true)
      } else {
        setIndex((value) => value + 1)
        setFlipped(false)
      }
    } catch (error) {
      console.error(error)
      toast('Impossible d’enregistrer cette carte. Réessaie.', 'error')
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      if (complete || busy) return
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault()
        if (!flipped) setFlipped(true)
      }
      if (flipped && ['1', '2', '3'].includes(event.key)) {
        event.preventDefault()
        rate(event.key === '1' ? 'again' : event.key === '2' ? 'good' : 'easy')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [flipped, complete, busy, current, results])

  if (!sessionCards.length) {
    return (
      <EmptyState
        icon={PartyPopper}
        title="Tout est à jour !"
        text="Aucune carte à réviser pour le moment. Reviens plus tard ou explore une leçon."
        action={<Link to="/reviser" className="btn btn-primary">Retour à Réviser</Link>}
      />
    )
  }

  if (complete) {
    const total = results.again + results.good + results.easy
    return (
      <div className="session-complete card">
        <div className="session-complete-icon"><PartyPopper size={42} /></div>
        <span className="pill pill-green"><Sparkles size={13} /> Session terminée</span>
        <h2>{total} carte{total > 1 ? 's' : ''} revue{total > 1 ? 's' : ''} !</h2>
        <p>Chaque rappel renforce ta mémoire. Le prochain arrivera au bon moment.</p>
        <div className="session-result-row">
          <div className="session-result again"><strong>{results.again}</strong><span>À revoir</span></div>
          <div className="session-result good"><strong>{results.good}</strong><span>Bien</span></div>
          <div className="session-result easy"><strong>{results.easy}</strong><span>Facile</span></div>
        </div>
        <Link to={finishHref} className="btn btn-primary btn-block btn-lg">
          {finishLabel} <ArrowRight size={19} />
        </Link>
        <Link to="/reviser" className="btn btn-ghost btn-block">
          <RotateCcw size={17} /> Retour au tableau de bord
        </Link>
      </div>
    )
  }

  return (
    <section className="flashcard-session" aria-label={title}>
      <div className="session-top">
        <div>
          <p className="eyebrow"><Layers size={14} /> {title}</p>
          {subtitle && <p className="session-subtitle">{subtitle}</p>}
        </div>
        <span className="session-counter">{index + 1} / {sessionCards.length}</span>
      </div>
      <ProgressBar value={progress} height={6} />

      <button
        type="button"
        className={`flashcard-scene${flipped ? ' is-flipped' : ''}`}
        onClick={() => setFlipped((value) => !value)}
        aria-label={flipped ? 'Voir la question' : 'Voir la réponse'}
      >
        <div className="flashcard-inner">
          <div className="flashcard-face flashcard-front">
            <div className="flashcard-cardtop">
              <span className="pill pill-violet"><Brain size={13} /> {current.chapterTitle || 'Révision'}</span>
              <span className="card-meta">{cardMeta}</span>
            </div>
            <div className="flashcard-content">
              <span className="face-label">Question</span>
              <h2>{current.front}</h2>
            </div>
            <span className="flashcard-flip-hint">
              <RotateCcw size={16} /> Touche la carte pour retourner
            </span>
          </div>
          <div className="flashcard-face flashcard-back">
            <div className="flashcard-cardtop">
              <span className="pill pill-green"><Check size={13} /> Réponse</span>
              {current.subjectName && <span className="card-meta">{current.subjectName}</span>}
            </div>
            <div className="flashcard-content">
              <span className="face-label">À retenir</span>
              <p className="flashcard-answer">{current.back}</p>
            </div>
            <span className="flashcard-flip-hint">
              <RotateCcw size={16} /> Touche pour revoir la question
            </span>
          </div>
        </div>
      </button>

      {!flipped ? (
        <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => setFlipped(true)}>
          Afficher la réponse <ChevronLeft size={19} className="flip-icon" />
        </button>
      ) : (
        <div className="rating-grid">
          <button type="button" className="rating-btn rating-again" onClick={() => rate('again')} disabled={busy}>
            <span className="rating-icon"><RotateCcw size={20} /></span>
            <span><strong>À revoir</strong><small>{nextIntervalPreview(current, 'again')}</small></span>
          </button>
          <button type="button" className="rating-btn rating-good" onClick={() => rate('good')} disabled={busy}>
            <span className="rating-icon"><ThumbsUp size={20} /></span>
            <span><strong>Bien</strong><small>{nextIntervalPreview(current, 'good')}</small></span>
          </button>
          <button type="button" className="rating-btn rating-easy" onClick={() => rate('easy')} disabled={busy}>
            <span className="rating-icon"><Zap size={20} /></span>
            <span><strong>Facile</strong><small>{nextIntervalPreview(current, 'easy')}</small></span>
          </button>
        </div>
      )}

      <div className="session-footnote">
        <Flame size={15} />
        <span>Un petit effort aujourd’hui = une grosse économie de temps demain.</span>
      </div>
    </section>
  )
}

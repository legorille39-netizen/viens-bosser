import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  Layers,
  Play,
  Sparkles,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { dueCards } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import FlashcardSession from '../components/FlashcardSession'

export default function Session() {
  const { cards, now } = useApp()
  const [searchParams] = useSearchParams()
  const mode = searchParams.get('mode') === 'all' ? 'all' : 'due'

  const sessionCards = useMemo(() => {
    const list = mode === 'all' ? [...cards] : dueCards(cards, now)
    return list.sort((a, b) => (Number(a.dueDate) || 0) - (Number(b.dueDate) || 0))
  }, [cards, mode, now])

  if (!sessionCards.length) {
    return (
      <div className="session-page">
        <div className="session-back-row">
          <Link to="/reviser" className="btn btn-ghost btn-small">
            <ArrowLeft size={17} /> Réviser
          </Link>
          <span className="session-back-mode">
            {mode === 'all' ? 'Révision libre' : 'Séance du jour'}
          </span>
        </div>
        <EmptyState
          icon={mode === 'all' ? Layers : CheckCircle2}
          title={!cards.length ? 'Aucune carte pour l’instant' : 'Tout est à jour !'}
          text={!cards.length
            ? 'Importe un cours pour générer tes premières flashcards.'
            : 'Aucune carte n’est due maintenant. Tu peux quand même faire une révision libre de tout ton paquet.'}
          action={(
            <div className="button-row">
              {cards.length > 0 && (
                <Link to="/reviser/session?mode=all" className="btn btn-primary">
                  <Play size={18} /> Révision libre
                </Link>
              )}
              {!cards.length ? (
                <Link to="/importer" className="btn btn-primary">
                  <Sparkles size={18} /> Importer un cours
                </Link>
              ) : (
                <Link to="/reviser" className="btn btn-ghost">Retour au tableau de bord</Link>
              )}
            </div>
          )}
        />
      </div>
    )
  }

  return (
    <div className="session-page">
      <div className="session-back-row">
        <Link to="/reviser" className="btn btn-ghost btn-small">
          <ArrowLeft size={17} /> Réviser
        </Link>
        <span className="session-back-mode">
          {mode === 'all' ? 'Révision libre' : 'Séance du jour'}
        </span>
      </div>

      <FlashcardSession
        cards={sessionCards}
        title={mode === 'all' ? 'Révision libre' : 'Séance du jour'}
        subtitle={mode === 'all'
          ? 'Toutes tes cartes, même celles déjà maîtrisées.'
          : 'Les cartes qui arrivent à échéance aujourd’hui.'}
        finishHref="/reviser"
        finishLabel="Retour à Réviser"
      />
    </div>
  )
}

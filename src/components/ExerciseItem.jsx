import { useState } from 'react'
import { ChevronDown, Eye, EyeOff, Lightbulb, PencilRuler } from 'lucide-react'
import RichText from './RichText'

export default function ExerciseItem({ exercise, index = 0, chapterTitle = '' }) {
  const [open, setOpen] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [showCorrection, setShowCorrection] = useState(false)

  return (
    <article className={`exercise-item card${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="exercise-head"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
      >
        <span className="exercise-number">{index + 1}</span>
        <span className="exercise-title-wrap">
          <strong>{exercise.title || `Exercice ${index + 1}`}</strong>
          {chapterTitle && <small>{chapterTitle}</small>}
        </span>
        <ChevronDown size={19} className={open ? 'rotated' : ''} />
      </button>

      {open && (
        <div className="exercise-body">
          <div className="exercise-section">
            <span className="exercise-label"><PencilRuler size={15} /> Énoncé</span>
            <RichText text={exercise.enonce} />
          </div>

          {exercise.indice && (
            <div className="exercise-hint-block">
              <button
                type="button"
                className="btn btn-ghost btn-small"
                onClick={() => setShowHint((value) => !value)}
              >
                {showHint ? <EyeOff size={16} /> : <Eye size={16} />}
                {showHint ? 'Masquer l’indice' : 'Voir un indice'}
              </button>
              {showHint && (
                <div className="exercise-hint">
                  <Lightbulb size={17} />
                  <RichText text={exercise.indice} />
                </div>
              )}
            </div>
          )}

          {exercise.corrige && (
            <div className="exercise-correction">
              <button
                type="button"
                className="btn btn-soft btn-block btn-small"
                onClick={() => setShowCorrection((value) => !value)}
              >
                {showCorrection ? <EyeOff size={16} /> : <Eye size={16} />}
                {showCorrection ? 'Masquer le corrigé' : 'Afficher le corrigé'}
              </button>
              {showCorrection && (
                <div className="exercise-corrected">
                  <span className="exercise-label">Corrigé</span>
                  <RichText text={exercise.corrige} />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  )
}

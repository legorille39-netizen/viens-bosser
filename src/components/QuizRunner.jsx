import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Lightbulb,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { getScoreMessage } from '../lib/utils'
import EmptyState from './EmptyState'
import ProgressBar from './ProgressBar'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F']

export default function QuizRunner({ chapter, questions = [], title = 'QCM' }) {
  const { addQcmErrorCard, recordQuizResult, toast } = useApp()
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState(null)
  const [validated, setValidated] = useState(false)
  const [answers, setAnswers] = useState([])
  const [wrongAdded, setWrongAdded] = useState(false)
  const [done, setDone] = useState(questions.length === 0)
  const [finalScore, setFinalScore] = useState(0)
  const [finishing, setFinishing] = useState(false)
  const [showCorrection, setShowCorrection] = useState(false)

  const current = questions[index]
  const isLast = index >= questions.length - 1
  const progress = questions.length ? Math.round((index / questions.length) * 100) : 0

  const reset = () => {
    setIndex(0)
    setSelected(null)
    setValidated(false)
    setAnswers([])
    setWrongAdded(false)
    setDone(false)
    setFinalScore(0)
    setShowCorrection(false)
  }

  const validate = async () => {
    if (selected === null || validated || !current) return
    const correct = selected === current.answerIndex
    setAnswers((previous) => [
      ...previous,
      { questionIndex: index, selected, correct },
    ])
    setValidated(true)
    if (!correct) {
      try {
        const card = await addQcmErrorCard(chapter, current, index)
        if (card) {
          setWrongAdded(true)
          toast('Erreur ajoutée à tes cartes à revoir.', 'info')
        }
      } catch (error) {
        console.error(error)
      }
    }
  }

  const next = async () => {
    if (!validated) return
    if (!isLast) {
      setIndex((value) => value + 1)
      setSelected(null)
      setValidated(false)
      setWrongAdded(false)
      return
    }
    setFinishing(true)
    try {
      const correctCount = answers.filter((answer) => answer.correct).length
      const score = Math.round((correctCount / questions.length) * 100)
      setFinalScore(score)
      await recordQuizResult({
        chapterId: chapter.id,
        score,
        correct: correctCount,
        total: questions.length,
      })
      setDone(true)
    } catch (error) {
      console.error(error)
      toast('Le résultat n’a pas pu être enregistré.', 'error')
    } finally {
      setFinishing(false)
    }
  }

  if (!questions.length) {
    return (
      <EmptyState
        icon={HelpCircle}
        title="Pas encore de QCM"
        text="Importe un cours PDF ou ajoute des questions pour t’entraîner."
        action={<Link to={`/importer?subject=${chapter?.subjectId || ''}`} className="btn btn-primary">Importer un cours</Link>}
      />
    )
  }

  if (done) {
    const correctCount = answers.filter((answer) => answer.correct).length
    return (
      <div className="quiz-result">
        <div className="quiz-score-card card">
          <span className="pill pill-violet"><Award size={14} /> Résultat</span>
          <div
            className="score-ring"
            style={{ '--score': `${finalScore}%` }}
            aria-label={`Score de ${finalScore} sur 100`}
          >
            <div>
              <strong>{finalScore}</strong>
              <span>/ 100</span>
            </div>
          </div>
          <h2>{getScoreMessage(finalScore)}</h2>
          <p>{correctCount} bonne{correctCount > 1 ? 's' : ''} réponse{correctCount > 1 ? 's' : ''} sur {questions.length}. {finalScore < 100 ? 'Les erreurs ont été ajoutées à tes cartes.' : 'Sans faute, bravo !'}</p>
          <div className="quiz-result-actions">
            <button type="button" className="btn btn-soft" onClick={reset}>
              <RotateCcw size={18} /> Recommencer
            </button>
            <Link to={`/chapitre/${chapter.id}`} className="btn btn-primary">
              Retour au chapitre <ArrowRight size={18} />
            </Link>
          </div>
        </div>

        <button
          type="button"
          className="collapse-toggle card"
          onClick={() => setShowCorrection((value) => !value)}
          aria-expanded={showCorrection}
        >
          <span><Lightbulb size={18} /> Voir le corrigé complet</span>
          <ChevronRight size={19} className={showCorrection ? 'rotated' : ''} />
        </button>

        {showCorrection && (
          <div className="correction-list">
            {questions.map((question, questionIndex) => {
              const answer = answers.find((item) => item.questionIndex === questionIndex)
              return (
                <div className="correction-item card" key={questionIndex}>
                  <div className="correction-head">
                    {answer?.correct ? <CheckCircle2 size={19} className="text-green" /> : <XCircle size={19} className="text-red" />}
                    <h3>{question.question}</h3>
                  </div>
                  <p className="correction-answer">
                    Bonne réponse : <strong>{question.choices[question.answerIndex]}</strong>
                  </p>
                  {!answer?.correct && answer && (
                    <p className="correction-your">Ta réponse : {question.choices[answer.selected]}</p>
                  )}
                  <p className="correction-explanation">{question.explanation}</p>
                </div>
              )
            })}
          </div>
        )}
      </div>
    )
  }

  return (
    <section className="quiz-runner">
      <div className="session-top">
        <div>
          <p className="eyebrow"><HelpCircle size={14} /> {title}</p>
          <p className="session-subtitle">{chapter.title}</p>
        </div>
        <span className="session-counter">{index + 1} / {questions.length}</span>
      </div>
      <ProgressBar value={progress} height={6} color="var(--pink)" />

      <div className="quiz-question card">
        <span className="pill pill-pink">Question {index + 1}</span>
        <h2>{current.question}</h2>
        <div className="quiz-options" role="radiogroup" aria-label="Choix de réponse">
          {current.choices.map((choice, choiceIndex) => {
            const isSelected = selected === choiceIndex
            const isCorrect = current.answerIndex === choiceIndex
            let className = 'quiz-option'
            if (isSelected) className += ' is-selected'
            if (validated && isCorrect) className += ' is-correct'
            if (validated && isSelected && !isCorrect) className += ' is-wrong'
            return (
              <button
                key={choiceIndex}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className={className}
                onClick={() => {
                  if (!validated) setSelected(choiceIndex)
                }}
                disabled={validated}
              >
                <span className="quiz-letter">{LETTERS[choiceIndex] || choiceIndex + 1}</span>
                <span className="quiz-choice-text">{choice}</span>
                {validated && isCorrect && <CheckCircle2 size={20} className="quiz-option-icon" />}
                {validated && isSelected && !isCorrect && <XCircle size={20} className="quiz-option-icon" />}
              </button>
            )
          })}
        </div>

        {validated && (
          <div className={`quiz-feedback ${selected === current.answerIndex ? 'is-correct' : 'is-wrong'}`}>
            <div className="quiz-feedback-head">
              {selected === current.answerIndex ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
              <strong>{selected === current.answerIndex ? 'Bonne réponse !' : 'Pas tout à fait…'}</strong>
            </div>
            {selected !== current.answerIndex && (
              <p>La bonne réponse est : <strong>{current.choices[current.answerIndex]}</strong>.</p>
            )}
            <p>{current.explanation}</p>
            {wrongAdded && (
              <span className="feedback-note"><Sparkles size={14} /> Cette question a été ajoutée à tes cartes à revoir.</span>
            )}
          </div>
        )}
      </div>

      {!validated ? (
        <button
          type="button"
          className="btn btn-primary btn-block btn-lg"
          onClick={validate}
          disabled={selected === null}
        >
          Valider ma réponse
        </button>
      ) : (
        <button
          type="button"
          className="btn btn-primary btn-block btn-lg"
          onClick={next}
          disabled={finishing}
        >
          {finishing ? <Loader2 size={19} className="spin" /> : null}
          {isLast ? 'Voir mon résultat' : 'Question suivante'}
          {!finishing && (isLast ? <Award size={19} /> : <ArrowRight size={19} />)}
        </button>
      )}
    </section>
  )
}

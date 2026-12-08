import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Brain,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  RefreshCw,
  Sparkles,
  Square,
  Volume2,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { generateFeynmanFeedback } from '../lib/gemini'
import ApiSettingsModal from '../components/ApiSettingsModal'
import EmptyState from '../components/EmptyState'

function formatClock(seconds) {
  const safe = Math.max(0, Math.round(seconds))
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export default function Feynman() {
  const { chapterId } = useParams()
  const { chapters, subjects, settings, recordFeynman, toast } = useApp()
  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  const [supported, setSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState(null)
  const [analysing, setAnalysing] = useState(false)
  const [apiOpen, setApiOpen] = useState(false)

  const recognitionRef = useRef(null)
  const finalRef = useRef('')
  const timerRef = useRef(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    setSupported(Boolean(SpeechRecognition))
    return () => {
      try {
        recognitionRef.current?.abort?.()
      } catch {
        // Rien à nettoyer.
      }
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [])

  useEffect(() => {
    if (!listening) {
      if (timerRef.current) window.clearInterval(timerRef.current)
      return undefined
    }
    timerRef.current = window.setInterval(() => setSeconds((value) => value + 1), 1000)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [listening])

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={Mic}
          title="Chapitre introuvable"
          text="Le test Feynman n’est plus disponible pour ce chapitre."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  const stopListening = () => {
    try {
      recognitionRef.current?.stop?.()
    } catch {
      // Le navigateur a parfois déjà arrêté la reconnaissance.
    }
    setListening(false)
    setInterim('')
  }

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setError('La dictée vocale n’est pas disponible sur ce navigateur. Tu peux écrire ton explication ci-dessous.')
      return
    }
    if (listening) {
      stopListening()
      return
    }
    setError('')
    setFeedback(null)
    setInterim('')
    finalRef.current = transcript

    const recognition = new SpeechRecognition()
    recognition.lang = 'fr-FR'
    recognition.continuous = true
    recognition.interimResults = true
    recognition.maxAlternatives = 1

    recognition.onresult = (event) => {
      let finalText = ''
      let interimText = ''
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i]
        const text = result[0]?.transcript || ''
        if (result.isFinal) finalText += `${text} `
        else interimText += text
      }
      if (finalText) {
        finalRef.current = `${finalRef.current} ${finalText}`.trim()
        setTranscript(finalRef.current)
      }
      setInterim(interimText.trim())
    }

    recognition.onerror = (event) => {
      setListening(false)
      setInterim('')
      if (event.error === 'not-allowed') {
        setError('Le micro est bloqué. Autorise l’accès au microphone dans Chrome, puis réessaie.')
      } else if (event.error === 'no-speech') {
        setError('Je n’ai rien entendu. Approche-toi du micro et réessaie.')
      } else if (event.error === 'network') {
        setError('La dictée a besoin d’Internet sur Chrome. Vérifie ta connexion ou écris ton texte.')
      } else if (!['aborted', 'interrupted'].includes(event.error)) {
        setError('La dictée s’est arrêtée. Tu peux réessayer ou écrire directement.')
      }
    }

    recognition.onend = () => {
      setListening(false)
      setInterim('')
    }

    recognitionRef.current = recognition
    try {
      recognition.start()
      setListening(true)
      setSeconds(0)
    } catch (err) {
      console.error(err)
      setError('Impossible de démarrer le micro. Attends une seconde et réessaie.')
      setListening(false)
    }
  }

  const onChangeTranscript = (event) => {
    const value = event.target.value
    setTranscript(value)
    finalRef.current = value
    if (feedback) setFeedback(null)
  }

  const reset = () => {
    stopListening()
    setTranscript('')
    finalRef.current = ''
    setInterim('')
    setSeconds(0)
    setFeedback(null)
    setError('')
  }

  const analyse = async () => {
    if (!settings.apiKey) {
      setError('Ajoute ta clé API Gemini gratuite pour recevoir un retour personnalisé.')
      setApiOpen(true)
      return
    }
    if (transcript.trim().length < 20) {
      setError('Explique au moins quelques phrases (20 caractères minimum) pour recevoir un retour utile.')
      return
    }
    setAnalysing(true)
    setError('')
    setFeedback(null)
    try {
      const result = await generateFeynmanFeedback({
        apiKey: settings.apiKey,
        model: settings.model,
        chapter,
        transcript: transcript.trim(),
      })
      setFeedback(result)
      try {
        await recordFeynman({ chapterId: chapter.id, score: result.score })
      } catch (activityError) {
        console.error(activityError)
      }
      toast('Retour Feynman prêt !', 'success')
    } catch (err) {
      console.error(err)
      setError(err?.message || 'L’analyse a échoué. Réessaie dans un instant.')
      if (err?.code === 'NO_KEY' || err?.code === 'NO_MODEL') setApiOpen(true)
    } finally {
      setAnalysing(false)
    }
  }

  const words = transcript.trim() ? transcript.trim().split(/\s+/).length : 0

  return (
    <div className="feynman-page">
      <header className="subpage-top">
        <Link to={`/chapitre/${chapter.id}`} className="icon-btn" aria-label="Retour au chapitre">
          <ArrowLeft size={21} />
        </Link>
        <span className="subpage-subject"><Mic size={15} /> Test Feynman</span>
        <span className="subpage-spacer" />
      </header>

      <section className="feynman-intro">
        <div className="feynman-intro-orb" aria-hidden="true"><Brain size={34} /></div>
        <span className="pill pill-yellow"><Sparkles size={13} /> La méthode qui révèle les trous</span>
        <h1>Explique-le comme à un ami.</h1>
        <p>
          Sans notes, avec tes mots. Si tu bloques, c’est exactement là qu’il faut revenir.
          Gemini écoute et te dit ce qui est clair… ou pas encore.
        </p>
        <div className="feynman-topic">
          <span>{subject?.name || 'Matière'}</span>
          <strong>{chapter.title}</strong>
        </div>
      </section>

      <div className="feynman-steps">
        <div><span>1</span><p>Choisis une notion du chapitre.</p></div>
        <div><span>2</span><p>Explique à voix haute, sans lire.</p></div>
        <div><span>3</span><p>Reçois un retour et une question.</p></div>
      </div>

      {!settings.apiKey && (
        <button type="button" className="api-status-banner feynman-api" onClick={() => setApiOpen(true)}>
          <span className="api-status-icon"><KeyRound size={20} /></span>
          <div>
            <strong>Clé Gemini requise pour le retour IA</strong>
            <small>Tu peux déjà t’enregistrer et écrire ton explication. La clé est gratuite.</small>
          </div>
          <ChevronRight size={18} />
        </button>
      )}

      <section className="feynman-recorder card">
        <div className="feynman-recorder-top">
          <div>
            <p className="eyebrow"><Volume2 size={14} /> Ta voix</p>
            <h2>{listening ? 'Je t’écoute…' : transcript ? 'Ton explication' : 'Prêt à parler ?'}</h2>
          </div>
          <span className={`feynman-timer${listening ? ' is-live' : ''}`}>
            <span className="record-dot" /> {formatClock(seconds)}
          </span>
        </div>

        <button
          type="button"
          className={`feynman-mic${listening ? ' is-listening' : ''}`}
          onClick={supported ? startListening : () => setError('La dictée vocale n’est pas disponible. Écris ton explication ci-dessous.')}
          aria-label={listening ? 'Arrêter la dictée' : 'Démarrer la dictée vocale'}
        >
          <span className="feynman-mic-ring" aria-hidden="true" />
          {listening ? <Square size={30} fill="currentColor" /> : <Mic size={32} />}
        </button>
        <p className="feynman-mic-label">
          {listening ? 'Touche pour arrêter' : supported ? 'Touche pour parler' : 'Dictée indisponible'}
        </p>
        {!supported && (
          <p className="feynman-support-note">
            <AlertCircle size={14} /> Pas de dictée sur ce navigateur : le clavier fonctionne aussi très bien.
          </p>
        )}

        {interim && (
          <div className="feynman-interim">
            <span>En direct</span> {interim}
          </div>
        )}

        <label className="field feynman-field">
          <span>Ton explication <em>(modifiable)</em></span>
          <textarea
            rows={7}
            value={transcript}
            onChange={onChangeTranscript}
            placeholder="Ex. La mémoire de travail est comme un petit bureau : on y pose seulement quelques éléments à la fois…"
          />
          <small className="field-hint">
            {words} mot{words > 1 ? 's' : ''} · parle naturellement, les hésitations n’ont pas d’importance.
          </small>
        </label>

        {error && (
          <div className="inline-alert inline-alert-error" role="alert">
            <AlertCircle size={18} /><span>{error}</span>
          </div>
        )}

        <div className="feynman-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={reset}
            disabled={!transcript && !listening}
          >
            <RefreshCw size={17} /> Recommencer
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={analyse}
            disabled={analysing || listening || transcript.trim().length < 20}
          >
            {analysing ? <Loader2 size={18} className="spin" /> : <Sparkles size={18} />}
            {analysing ? 'Analyse en cours…' : 'Analyser mon explication'}
          </button>
        </div>

        {analysing && (
          <p className="feynman-analysing">
            Gemini compare ton explication au cours. Cela prend quelques secondes.
          </p>
        )}
      </section>

      {feedback && (
        <section className="feynman-result">
          <div className="feynman-score-card card">
            <span className="pill pill-violet"><Brain size={13} /> Retour Feynman</span>
            <div className="score-ring" style={{ '--score': `${feedback.score}%` }} aria-label={`Score de ${feedback.score} sur 100`}>
              <div>
                <strong>{feedback.score}</strong>
                <span>/ 100</span>
              </div>
            </div>
            <h2>{feedback.score >= 80 ? 'Très clair !' : feedback.score >= 55 ? 'Bonne base, à préciser.' : 'Un bon début, continue.'}</h2>
            <p>{feedback.global}</p>
          </div>

          {feedback.pointsForts.length > 0 && (
            <div className="feynman-block card">
              <div className="feynman-block-head">
                <CheckCircle2 size={19} className="text-green" />
                <h3>Ce qui est déjà solide</h3>
              </div>
              <ul className="feedback-list feedback-good">
                {feedback.pointsForts.map((point, index) => <li key={index}>{point}</li>)}
              </ul>
            </div>
          )}

          {feedback.manques.length > 0 && (
            <div className="feynman-block card">
              <div className="feynman-block-head">
                <Lightbulb size={19} className="text-yellow" />
                <h3>Ce qu’il manque encore</h3>
              </div>
              <div className="feedback-missing">
                {feedback.manques.map((manque, index) => (
                  <div key={index} className="feedback-missing-item">
                    <strong>{manque.point}</strong>
                    {manque.explication && <p>{manque.explication}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {(feedback.prochaineEtape || feedback.question) && (
            <div className="feynman-next card">
              <span className="feynman-next-icon"><Sparkles size={21} /></span>
              <div>
                {feedback.prochaineEtape && (
                  <>
                    <span>Ta prochaine étape</span>
                    <p>{feedback.prochaineEtape}</p>
                  </>
                )}
                {feedback.question && (
                  <div className="feynman-question">
                    <Lightbulb size={16} />
                    <p>{feedback.question}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="button-row feynman-result-actions">
            <button type="button" className="btn btn-soft" onClick={reset}>
              <Mic size={17} /> Réessayer
            </button>
            <Link to={`/chapitre/${chapter.id}/lecon`} className="btn btn-primary">
              Revoir la leçon <ChevronRight size={17} />
            </Link>
          </div>
        </section>
      )}

      <div className="lecture-footnote">
        <MicOff size={15} />
        <span>Ta voix n’est pas stockée : seule la transcription sert à l’analyse Gemini.</span>
      </div>

      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />
    </div>
  )
}

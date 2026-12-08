import { useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ChevronDown,
  Gauge,
  Headphones,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'
import { formatMinutes, wordCount } from '../lib/utils'
import RichText from './RichText'

function formatClock(seconds) {
  const safe = Math.max(0, Math.round(seconds || 0))
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  return `${minutes}:${String(rest).padStart(2, '0')}`
}

export default function PodcastPlayer({ podcast, chapterTitle, subjectName }) {
  const [supported, setSupported] = useState(true)
  const [voices, setVoices] = useState([])
  const [status, setStatus] = useState('idle')
  const [rate, setRate] = useState(1)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  const [showScript, setShowScript] = useState(true)
  const utteranceRef = useRef(null)
  const offsetRef = useRef(0)
  const rateRef = useRef(1)
  const script = podcast?.script || ''

  const estimatedSeconds = useMemo(() => {
    const words = wordCount(script)
    return Math.round((words / 160) * 60)
  }, [script])

  const loadVoices = () => {
    if (!('speechSynthesis' in window)) {
      setSupported(false)
      return
    }
    const available = window.speechSynthesis.getVoices()
    setVoices(available.filter((voice) => voice.lang?.toLowerCase().startsWith('fr')))
  }

  useEffect(() => {
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      setSupported(false)
      return undefined
    }
    loadVoices()
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices)
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices)
      window.speechSynthesis.cancel()
    }
  }, [])

  useEffect(() => () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel()
  }, [])

  const speakFrom = (offset, playbackRate = rateRef.current) => {
    if (!supported) return
    const synth = window.speechSynthesis
    synth.cancel()
    setError('')
    const safeOffset = Math.max(0, Math.min(script.length - 1, offset))
    if (!script.trim()) return
    offsetRef.current = safeOffset
    const utterance = new SpeechSynthesisUtterance(script.slice(safeOffset))
    utterance.lang = 'fr-FR'
    const frenchVoice = voices.find((voice) => voice.lang === 'fr-FR') || voices[0]
    if (frenchVoice) utterance.voice = frenchVoice
    utterance.rate = playbackRate
    utterance.pitch = 1.02
    utterance.onstart = () => setStatus('playing')
    utterance.onboundary = (event) => {
      if (typeof event.charIndex === 'number') {
        const absolute = safeOffset + event.charIndex
        setProgress(Math.min(100, Math.round((absolute / Math.max(1, script.length)) * 100)))
      }
    }
    utterance.onend = () => {
      setStatus('ended')
      setProgress(100)
    }
    utterance.onerror = (event) => {
      if (['interrupted', 'canceled'].includes(event.error)) return
      setStatus('idle')
      setError(
        event.error === 'not-allowed'
          ? 'Le navigateur a bloqué la lecture audio. Touche à nouveau sur Lecture.'
          : 'La synthèse vocale a rencontré un problème. Essaie de recharger la page.',
      )
    }
    utteranceRef.current = utterance
    setStatus('playing')
    setTimeout(() => synth.speak(utterance), 30)
  }

  const togglePlay = () => {
    if (!supported) return
    const synth = window.speechSynthesis
    if (status === 'playing') {
      synth.pause()
      setStatus('paused')
      return
    }
    if (status === 'paused') {
      synth.resume()
      setStatus('playing')
      return
    }
    if (status === 'ended') {
      setProgress(0)
      speakFrom(0, rateRef.current)
      return
    }
    speakFrom(progress > 0 ? Math.round((progress / 100) * script.length) : 0, rateRef.current)
  }

  const stop = () => {
    if (!supported) return
    window.speechSynthesis.cancel()
    offsetRef.current = 0
    setStatus('idle')
    setProgress(0)
    setError('')
  }

  const changeRate = (nextRate) => {
    setRate(nextRate)
    rateRef.current = nextRate
    if (status === 'playing' || status === 'paused') {
      const offset = Math.round((progress / 100) * script.length)
      setTimeout(() => speakFrom(offset, nextRate), 60)
    }
  }

  if (!podcast?.script) {
    return (
      <div className="podcast-unavailable card">
        <Headphones size={30} />
        <h3>Podcast pas encore disponible</h3>
        <p>Réimporte ce cours ou génère son contenu pour écouter le script audio.</p>
      </div>
    )
  }

  const currentSeconds = (progress / 100) * (estimatedSeconds / Math.max(0.5, rate))

  return (
    <div className="podcast-page">
      <section className="podcast-hero">
        <div className="podcast-orbit" aria-hidden="true">
          <span className="podcast-orbit-ring" />
          <span className="podcast-orbit-dot" />
        </div>
        <div className="podcast-hero-top">
          <span className="podcast-art"><Headphones size={34} /></span>
          <div>
            <p className="eyebrow">{subjectName || 'Podcast de révision'}</p>
            <h2>{podcast.title || `Podcast — ${chapterTitle}`}</h2>
            <p className="podcast-meta">
              {formatMinutes(podcast.estimatedMinutes || Math.round(estimatedSeconds / 60))} · Voix française
            </p>
          </div>
        </div>

        <div className="podcast-progress">
          <div className="podcast-progress-labels">
            <span>{formatClock(currentSeconds)}</span>
            <span>{formatClock(estimatedSeconds / Math.max(0.5, rate))}</span>
          </div>
          <div className="progress-track" style={{ height: 7 }}>
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>

        <div className="podcast-controls">
          <button type="button" className="podcast-side-btn" onClick={stop} aria-label="Arrêter la lecture">
            <Square size={18} />
          </button>
          <button
            type="button"
            className="podcast-play-btn"
            onClick={togglePlay}
            aria-label={status === 'playing' ? 'Mettre en pause' : 'Lire le podcast'}
            disabled={!supported}
          >
            {status === 'playing' ? <Pause size={29} fill="currentColor" /> : <Play size={29} fill="currentColor" />}
          </button>
          <button
            type="button"
            className="podcast-side-btn"
            onClick={() => {
              setProgress(0)
              speakFrom(0, rateRef.current)
            }}
            aria-label="Recommencer depuis le début"
          >
            <RotateCcw size={18} />
          </button>
        </div>

        <div className="podcast-rate-row">
          <span className="podcast-rate-label"><Gauge size={15} /> Vitesse</span>
          <div className="speed-pills">
            {[0.8, 1, 1.2, 1.5].map((speed) => (
              <button
                key={speed}
                type="button"
                className={`speed-pill${rate === speed ? ' is-active' : ''}`}
                onClick={() => changeRate(speed)}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>

        <p className="podcast-status">
          {!supported && (
            <><AlertCircle size={15} /> La synthèse vocale n’est pas disponible sur ce navigateur.</>
          )}
          {supported && status === 'playing' && <><Volume2 size={15} /> Lecture en cours…</>}
          {supported && status === 'paused' && <><Pause size={15} /> En pause</>}
          {supported && status === 'ended' && <>Terminé. Tu peux réécouter ou ralentir.</>}
          {supported && status === 'idle' && <>Appuie sur lecture. Tu peux régler la vitesse.</>}
        </p>
        {error && (
          <div className="podcast-error" role="alert">
            <AlertCircle size={16} /> {error}
          </div>
        )}
        {supported && !voices.length && (
          <p className="podcast-voice-note">
            Astuce : dans les réglages de ton téléphone, installe une voix française (Google Synthèse vocale) pour un meilleur rendu.
          </p>
        )}
      </section>

      <button
        type="button"
        className="collapse-toggle card"
        onClick={() => setShowScript((value) => !value)}
        aria-expanded={showScript}
      >
        <span><Headphones size={18} /> Lire le script</span>
        <ChevronDown size={19} className={showScript ? 'rotated' : ''} />
      </button>

      {showScript && (
        <article className="podcast-script card">
          {script.split(/\n{2,}/).filter(Boolean).map((paragraph, index) => (
            <RichText key={index} text={paragraph} />
          ))}
        </article>
      )}
    </div>
  )
}

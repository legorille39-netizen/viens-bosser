import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Brain,
  FileText,
  Headphones,
  Layers,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { useApp } from '../state/AppContext'

export default function Onboarding() {
  const {
    settings,
    loading,
    updateSettings,
    seedDemo,
    toast,
  } = useApp()
  const navigate = useNavigate()
  const [name, setName] = useState(settings.name || '')
  const [busy, setBusy] = useState(false)

  if (loading || settings.onboarded) return null

  const finish = async ({ demo = false } = {}) => {
    if (busy) return
    setBusy(true)
    try {
      if (demo) {
        await seedDemo()
        await updateSettings({ name: name.trim(), onboarded: true })
        toast('Exemple chargé. Explore librement !', 'success')
        navigate('/')
      } else {
        await updateSettings({ name: name.trim(), onboarded: true })
        navigate('/importer')
      }
    } catch (error) {
      console.error(error)
      toast('Un petit souci technique. Réessaie.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="onboarding" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div className="onboarding-glow" aria-hidden="true" />
      <div className="onboarding-card">
        <div className="onboarding-logo">
          <div className="brand-mark"><Wand2 size={28} /></div>
          <span>Viens bosser</span>
        </div>

        <div className="onboarding-hero">
          <span className="pill pill-yellow"><Sparkles size={14} /> 100 % gratuit</span>
          <h1 id="onboarding-title">Ton cours devient<br />une machine à réviser.</h1>
          <p>
            Envoie un PDF ou une photo. L’IA prépare ta leçon, tes flashcards,
            tes QCM, ta carte mentale et ton podcast. Tes révisions restent sur ton téléphone.
          </p>
        </div>

        <div className="onboarding-features">
          <div className="onboarding-feature">
            <span className="feature-bubble violet"><FileText size={20} /></span>
            <div><strong>Importe</strong><small>PDF ou photo de cours</small></div>
          </div>
          <div className="onboarding-feature">
            <span className="feature-bubble pink"><Layers size={20} /></span>
            <div><strong>Révise</strong><small>Cartes, QCM et leçons</small></div>
          </div>
          <div className="onboarding-feature">
            <span className="feature-bubble green"><Headphones size={20} /></span>
            <div><strong>Écoute</strong><small>Podcasts et fiches</small></div>
          </div>
        </div>

        <label className="field">
          <span>Ton prénom <em>(facultatif)</em></span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Lina"
            autoComplete="given-name"
            maxLength={40}
          />
        </label>

        <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => finish()} disabled={busy}>
          {busy ? <Loader2 size={20} className="spin" /> : <Brain size={20} />}
          Je commence
          {!busy && <ArrowRight size={19} />}
        </button>
        <button type="button" className="btn btn-ghost btn-block" onClick={() => finish({ demo: true })} disabled={busy}>
          <Sparkles size={18} /> Découvrir avec un exemple
        </button>

        <p className="onboarding-footnote">
          Aucun abonnement. Aucune publicité. Ta clé Gemini reste sur cet appareil.
        </p>
      </div>
    </div>
  )
}

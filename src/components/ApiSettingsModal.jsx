import { useEffect, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Wifi,
} from 'lucide-react'
import Modal from './Modal'
import { useApp } from '../state/AppContext'
import { testGeminiConnection } from '../lib/gemini'
import { DEFAULT_MODEL, MODEL_SUGGESTIONS } from '../lib/constants'

export default function ApiSettingsModal({ open, onClose, onSaved }) {
  const { settings, updateSettings, toast } = useApp()
  const [apiKey, setApiKey] = useState(settings.apiKey || '')
  const [model, setModel] = useState(settings.model || DEFAULT_MODEL)
  const [showKey, setShowKey] = useState(false)
  const [testing, setTesting] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!open) return
    setApiKey(settings.apiKey || '')
    setModel(settings.model || DEFAULT_MODEL)
    setShowKey(false)
    setError('')
    setSuccess('')
  }, [open, settings.apiKey, settings.model])

  const save = async () => {
    if (!model.trim()) {
      setError('Le nom du modèle ne peut pas être vide.')
      return
    }
    setSaving(true)
    setError('')
    try {
      await updateSettings({ apiKey: apiKey.trim(), model: model.trim() })
      toast('Paramètres Gemini enregistrés.', 'success')
      onSaved?.()
      onClose?.()
    } catch (err) {
      setError(err?.message || 'Impossible d’enregistrer les paramètres.')
    } finally {
      setSaving(false)
    }
  }

  const test = async () => {
    setError('')
    setSuccess('')
    if (!apiKey.trim()) {
      setError('Colle d’abord une clé API Gemini.')
      return
    }
    if (!model.trim()) {
      setError('Indique le nom du modèle à tester.')
      return
    }
    setTesting(true)
    try {
      await testGeminiConnection({ apiKey: apiKey.trim(), model: model.trim() })
      setSuccess('Connexion réussie : Gemini répond correctement avec ce modèle.')
      toast('Connexion à Gemini réussie !', 'success')
    } catch (err) {
      setError(err?.message || 'La connexion à Gemini a échoué.')
      if (err?.detail) console.warn('Détail Gemini :', err.detail)
    } finally {
      setTesting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Clé API Gemini"
      subtitle="La connexion gratuite qui fait fonctionner l’IA."
      size="lg"
      footer={(
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Annuler</button>
          <button type="button" className="btn btn-primary" onClick={save} disabled={saving || testing}>
            {saving ? <Loader2 size={18} className="spin" /> : <ShieldCheck size={18} />}
            Enregistrer
          </button>
        </>
      )}
    >
      <div className="info-banner">
        <Sparkles size={18} />
        <div>
          <strong>Gratuit avec Google AI Studio.</strong>
          <p>Crée une clé API gratuite, puis colle-la ici. Aucun abonnement, aucune carte bancaire.</p>
          <a
            className="text-link"
            href="https://aistudio.google.com/api-keys"
            target="_blank"
            rel="noreferrer"
          >
            Obtenir une clé gratuite <ExternalLink size={14} />
          </a>
        </div>
      </div>

      <label className="field">
        <span>Clé API</span>
        <div className="input-with-action">
          <KeyRound size={18} className="input-icon" />
          <input
            type={showKey ? 'text' : 'password'}
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="AIza…"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="with-icon"
          />
          <button
            type="button"
            className="input-action"
            onClick={() => setShowKey((value) => !value)}
            aria-label={showKey ? 'Masquer la clé' : 'Afficher la clé'}
          >
            {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </label>

      <label className="field">
        <span>Modèle Gemini</span>
        <input
          value={model}
          onChange={(event) => setModel(event.target.value)}
          placeholder={DEFAULT_MODEL}
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
        />
        <small className="field-hint">
          Par défaut : <strong>{DEFAULT_MODEL}</strong>, un modèle Flash gratuit. Tu peux coller un autre nom si Google le remplace.
        </small>
      </label>

      <div className="suggestion-row">
        {MODEL_SUGGESTIONS.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className={`chip${model === suggestion ? ' is-active' : ''}`}
            onClick={() => setModel(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="security-note">
        <ShieldCheck size={17} />
        <p>
          Ta clé reste uniquement dans le stockage de ton téléphone. Elle n’est envoyée qu’à Google.
          Ne l’inclue pas dans une sauvegarde que tu partages.
        </p>
      </div>

      <div className="quota-note">
        <Wifi size={16} />
        <p>
          Le service gratuit peut limiter le nombre de requêtes par minute ou par jour.
          Si tu vois « quota atteint », attends un peu puis réessaie.
        </p>
      </div>

      {error && (
        <div className="inline-alert inline-alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="inline-alert inline-alert-success" role="status">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

      <button type="button" className="btn btn-soft btn-block" onClick={test} disabled={testing || saving}>
        {testing ? <Loader2 size={18} className="spin" /> : <Wifi size={18} />}
        {testing ? 'Test en cours…' : 'Tester la connexion'}
      </button>
    </Modal>
  )
}

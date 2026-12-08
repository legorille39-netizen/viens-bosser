import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  Download,
  ExternalLink,
  Flame,
  GraduationCap,
  KeyRound,
  Layers,
  Loader2,
  Mail,
  Palette,
  Pencil,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  User,
  Wand2,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { APPEARANCES, APP_VERSION } from '../lib/constants'
import { computeGlobalStats, initials } from '../lib/utils'
import ApiSettingsModal from '../components/ApiSettingsModal'
import BackupModal from '../components/BackupModal'
import Modal from '../components/Modal'
import ProgressBar from '../components/ProgressBar'

const GOAL_OPTIONS = [10, 20, 30, 50]

export default function Profile() {
  const {
    settings,
    subjects,
    chapters,
    cards,
    activities,
    updateSettings,
    canInstall,
    isInstalled,
    promptInstall,
    toast,
  } = useApp()

  const [searchParams, setSearchParams] = useSearchParams()
  const [apiOpen, setApiOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [installHelpOpen, setInstallHelpOpen] = useState(false)
  const [form, setForm] = useState({ name: settings.name || '', email: settings.email || '' })
  const [savingProfile, setSavingProfile] = useState(false)
  const [notificationBusy, setNotificationBusy] = useState(false)

  const stats = computeGlobalStats({ cards, activities, chapters, settings })

  useEffect(() => {
    if (searchParams.get('api') !== '1') return
    setApiOpen(true)
    const next = new URLSearchParams(searchParams)
    next.delete('api')
    setSearchParams(next, { replace: true })
  }, [searchParams, setSearchParams])

  const openEdit = () => {
    setForm({ name: settings.name || '', email: settings.email || '' })
    setEditOpen(true)
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setSavingProfile(true)
    try {
      await updateSettings({
        name: form.name.trim(),
        email: form.email.trim(),
      })
      toast('Profil mis à jour.', 'success')
      setEditOpen(false)
    } catch (error) {
      toast(error?.message || 'Impossible d’enregistrer le profil.', 'error')
    } finally {
      setSavingProfile(false)
    }
  }

  const setAppearance = async (appearance) => {
    try {
      await updateSettings({ appearance })
    } catch (error) {
      toast(error?.message || 'Impossible de changer le thème.', 'error')
    }
  }

  const setGoal = async (goal) => {
    try {
      await updateSettings({ dailyGoal: goal })
      toast(`Objectif : ${goal} actions par jour.`, 'success')
    } catch (error) {
      toast(error?.message || 'Impossible de changer l’objectif.', 'error')
    }
  }

  const toggleNotifications = async () => {
    if (settings.notifications) {
      await updateSettings({ notifications: false })
      toast('Rappels quotidiens désactivés.', 'info')
      return
    }
    if (typeof Notification === 'undefined') {
      toast('Ce navigateur ne gère pas les notifications.', 'error')
      return
    }
    setNotificationBusy(true)
    try {
      let permission = Notification.permission
      if (permission === 'default') permission = await Notification.requestPermission()
      if (permission === 'granted') {
        await updateSettings({ notifications: true })
        toast('Rappel quotidien activé.', 'success')
      } else {
        toast('Notifications refusées. Autorise-les dans les réglages de Chrome.', 'error')
      }
    } catch (error) {
      toast(error?.message || 'Impossible d’activer les notifications.', 'error')
    } finally {
      setNotificationBusy(false)
    }
  }

  const toggleReducedMotion = async () => {
    try {
      await updateSettings({ reducedMotion: !settings.reducedMotion })
    } catch (error) {
      toast(error?.message || 'Impossible de modifier ce réglage.', 'error')
    }
  }

  const installApp = async () => {
    if (isInstalled) {
      toast('Viens bosser est déjà installée.', 'info')
      return
    }
    const result = await promptInstall()
    if (result?.outcome === 'accepted') {
      toast('Installation lancée. Retrouve l’app sur ton écran d’accueil.', 'success')
    } else if (result?.outcome === 'dismissed') {
      toast('Installation annulée. Tu peux réessayer quand tu veux.', 'info')
    } else {
      setInstallHelpOpen(true)
    }
  }

  return (
    <div className="profile-page">
      <header className="top-page-head">
        <div>
          <p className="eyebrow">Mon espace</p>
          <h1>Profil</h1>
          <p className="page-subtitle">Tes réglages, tes données, ta façon de bosser.</p>
        </div>
        <Link to="/" className="icon-btn" aria-label="Retour à l’accueil">
          <BookOpen size={21} />
        </Link>
      </header>

      <section className="profile-hero card">
        <div className="profile-glow" aria-hidden="true" />
        <div className="profile-identity">
          <span className="avatar avatar-xl">{initials(settings.name)}</span>
          <div className="profile-identity-text">
            <span className="pill pill-violet"><Sparkles size={12} /> Mon espace</span>
            <h2>{settings.name || 'Bienvenue chez toi'}</h2>
            <p>{settings.email || 'Tout reste privé sur ce téléphone.'}</p>
          </div>
          <button type="button" className="icon-btn profile-edit-btn" onClick={openEdit} aria-label="Modifier mon profil">
            <Pencil size={18} />
          </button>
        </div>

        <div className="profile-stats">
          <div><strong>{stats.streak}</strong><span>jours de série</span></div>
          <div><strong>{stats.mastered}</strong><span>cartes maîtrisées</span></div>
          <div><strong>{subjects.length}</strong><span>matières</span></div>
          <div><strong>{stats.reviews}</strong><span>rappels actifs</span></div>
        </div>

        <div className="profile-mastery">
          <div className="profile-mastery-head">
            <span><Target size={15} /> Maîtrise globale</span>
            <strong>{stats.masteryRate} %</strong>
          </div>
          <ProgressBar value={stats.masteryRate} height={8} />
          <small>{stats.totalCards} cartes · {stats.totalChapters} chapitres · {stats.activeDays} jours actifs</small>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-head">
          <div>
            <p className="eyebrow"><User size={14} /> Toi</p>
            <h2>Mon profil</h2>
          </div>
        </div>
        <div className="profile-card card">
          <button type="button" className="settings-row" onClick={openEdit}>
            <span className="settings-icon"><User size={19} /></span>
            <span>
              <strong>Prénom et e-mail</strong>
              <small>{settings.name || 'Ajoute ton prénom'} · {settings.email || 'Pas d’e-mail'}</small>
            </span>
            <ChevronRight size={18} />
          </button>
          <div className="settings-row settings-row-static">
            <span className="settings-icon"><GraduationCap size={19} /></span>
            <span>
              <strong>Mon parcours</strong>
              <small>{chapters.length} chapitres · {cards.length} cartes · {stats.reviews} rappels</small>
            </span>
            <Link to="/matieres" className="text-link">Voir</Link>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-head">
          <div>
            <p className="eyebrow"><Palette size={14} /> Confort</p>
            <h2>Préférences</h2>
          </div>
        </div>
        <div className="profile-card card">
          <div className="setting-block">
            <div className="setting-label">
              <span className="settings-icon"><Palette size={19} /></span>
              <div><strong>Ambiance</strong><small>Choisis la nuit qui te ressemble.</small></div>
            </div>
            <div className="appearance-options">
              {APPEARANCES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={`appearance-option appearance-${theme.id}${settings.appearance === theme.id ? ' is-active' : ''}`}
                  onClick={() => setAppearance(theme.id)}
                  aria-pressed={settings.appearance === theme.id}
                >
                  <span className="appearance-preview">
                    <span />
                    <span />
                    <span />
                  </span>
                  <strong>{theme.label}</strong>
                  <small>{theme.description}</small>
                  {settings.appearance === theme.id && <span className="appearance-check"><Check size={13} /></span>}
                </button>
              ))}
            </div>
          </div>

          <div className="setting-block">
            <div className="setting-label">
              <span className="settings-icon icon-yellow"><Target size={19} /></span>
              <div><strong>Objectif quotidien</strong><small>Combien de petites actions pour une journée réussie ?</small></div>
            </div>
            <div className="goal-chips">
              {GOAL_OPTIONS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  className={`goal-chip${settings.dailyGoal === goal ? ' is-active' : ''}`}
                  onClick={() => setGoal(goal)}
                  aria-pressed={settings.dailyGoal === goal}
                >
                  {goal}
                  <small>actions</small>
                </button>
              ))}
            </div>
            <div className="goal-progress-mini">
              <ProgressBar value={stats.goalProgress} height={6} />
              <span>{Math.min(stats.todayCount, stats.goal)} / {stats.goal} aujourd’hui</span>
            </div>
          </div>

          <label className="toggle-row">
            <span className="settings-icon icon-pink"><Bell size={19} /></span>
            <span>
              <strong>Rappel quotidien</strong>
              <small>Une notification douce quand des cartes sont dues.</small>
            </span>
            {notificationBusy ? (
              <Loader2 size={20} className="spin" />
            ) : (
              <input
                type="checkbox"
                className="switch"
                checked={Boolean(settings.notifications)}
                onChange={toggleNotifications}
              />
            )}
          </label>

          <label className="toggle-row">
            <span className="settings-icon icon-blue"><Wand2 size={19} /></span>
            <span>
              <strong>Réduire les animations</strong>
              <small>Moins de mouvement, plus de calme.</small>
            </span>
            <input
              type="checkbox"
              className="switch"
              checked={Boolean(settings.reducedMotion)}
              onChange={toggleReducedMotion}
            />
          </label>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-head">
          <div>
            <p className="eyebrow"><Sparkles size={14} /> Intelligence artificielle</p>
            <h2>Gemini</h2>
          </div>
        </div>
        <div className="gemini-card card">
          <div className="gemini-head">
            <span className="gemini-icon"><Sparkles size={23} /></span>
            <div>
              <h3>Ta clé, ton accès gratuit</h3>
              <p>Analyse de cours, QCM, podcasts, Feynman et prédictions d’examen.</p>
            </div>
            {settings.apiKey ? (
              <span className="pill pill-green"><Check size={12} /> Connecté</span>
            ) : (
              <span className="pill pill-yellow"><KeyRound size={12} /> À configurer</span>
            )}
          </div>
          <div className="gemini-model">
            <span>Modèle utilisé</span>
            <code>{settings.model}</code>
          </div>
          <button type="button" className="btn btn-primary btn-block" onClick={() => setApiOpen(true)}>
            <KeyRound size={18} /> {settings.apiKey ? 'Gérer ma clé API' : 'Ajouter ma clé gratuite'}
          </button>
          <p className="modal-fineprint">
            La clé est stockée dans IndexedDB sur cet appareil et envoyée uniquement à Google Gemini.
            Aucun abonnement, aucune carte bancaire.
          </p>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-head">
          <div>
            <p className="eyebrow"><ShieldCheck size={14} /> Sur ce téléphone</p>
            <h2>Mes données</h2>
          </div>
        </div>
        <div className="profile-card card">
          <button type="button" className="settings-row" onClick={() => setBackupOpen(true)}>
            <span className="settings-icon"><Download size={19} /></span>
            <span>
              <strong>Sauvegarde JSON</strong>
              <small>Exporter, restaurer ou tout effacer.</small>
            </span>
            <ChevronRight size={18} />
          </button>
          <button type="button" className="settings-row" onClick={installApp}>
            <span className="settings-icon icon-green"><Smartphone size={19} /></span>
            <span>
              <strong>{isInstalled ? 'Application installée' : 'Installer Viens bosser'}</strong>
              <small>
                {isInstalled
                  ? 'Tu utilises déjà la version installée.'
                  : canInstall
                    ? 'Ajoute l’app à ton écran d’accueil.'
                    : 'Chrome → menu → Ajouter à l’écran d’accueil.'}
              </small>
            </span>
            {isInstalled ? <Check size={18} className="text-green" /> : <ChevronRight size={18} />}
          </button>
          <div className="settings-row settings-row-static">
            <span className="settings-icon icon-blue"><Layers size={19} /></span>
            <span>
              <strong>Stockage local</strong>
              <small>{subjects.length} matières · {chapters.length} chapitres · {cards.length} cartes · {activities.length} activités</small>
            </span>
            <span className="pill pill-violet">IndexedDB</span>
          </div>
        </div>
      </section>

      <section className="profile-section">
        <div className="profile-section-head">
          <div>
            <p className="eyebrow"><Sparkles size={14} /> Le projet</p>
            <h2>À propos</h2>
          </div>
        </div>
        <div className="about-card card">
          <div className="about-brand">
            <span className="brand-mark"><span>VB</span></span>
            <div>
              <strong>Viens bosser</strong>
              <small>Version {APP_VERSION}</small>
            </div>
          </div>
          <p>
            Une app de révision pensée pour le téléphone : tes cours deviennent des leçons,
            des flashcards, des QCM, des cartes mentales et des podcasts. Pas de compte,
            pas de publicité, pas d’abonnement.
          </p>
          <div className="about-tags">
            <span>100 % gratuit</span>
            <span>Sans publicité</span>
            <span>Données locales</span>
            <span>Hors ligne</span>
          </div>
          <div className="about-links">
            <a href="https://aistudio.google.com/api-keys" target="_blank" rel="noreferrer" className="text-link">
              Clé Gemini gratuite <ExternalLink size={14} />
            </a>
            <button type="button" className="text-link" onClick={() => setInstallHelpOpen(true)}>
              Comment installer l’app ? <ChevronRight size={14} />
            </button>
          </div>
          <div className="about-note">
            <ShieldCheck size={17} />
            <p>
              Viens bosser ne remplace ni ton cours ni ton professeur. L’IA peut se tromper :
              garde toujours ton support officiel comme référence.
            </p>
          </div>
        </div>
      </section>

      <div className="profile-footer">
        <Flame size={16} />
        <span>Fait pour celles et ceux qui veulent y arriver.</span>
        <span aria-hidden="true">✦</span>
      </div>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Mon profil"
        subtitle="Juste ce qu’il faut pour personnaliser l’accueil."
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setEditOpen(false)}>Annuler</button>
            <button type="submit" form="profile-form" className="btn btn-primary" disabled={savingProfile}>
              {savingProfile ? <Loader2 size={17} className="spin" /> : <Check size={17} />}
              Enregistrer
            </button>
          </>
        )}
      >
        <form id="profile-form" onSubmit={saveProfile} className="form-stack">
          <label className="field">
            <span>Prénom</span>
            <input
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="Ex. Lina"
              maxLength={40}
              autoComplete="given-name"
            />
          </label>
          <label className="field">
            <span>E-mail <em>(facultatif)</em></span>
            <div className="input-with-action">
              <Mail size={17} className="input-icon" />
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                placeholder="toi@exemple.fr"
                className="with-icon"
                autoComplete="email"
              />
            </div>
            <small className="field-hint">Il reste sur cet appareil et n’est jamais envoyé.</small>
          </label>
        </form>
      </Modal>

      <Modal
        open={installHelpOpen}
        onClose={() => setInstallHelpOpen(false)}
        title="Installer sur Android"
        subtitle="Quelques gestes, et Viens bosser rejoint ton écran d’accueil."
        footer={<button type="button" className="btn btn-primary btn-block" onClick={() => setInstallHelpOpen(false)}>Compris</button>}
      >
        <div className="install-steps">
          <div><span>1</span><p>Ouvre Viens bosser dans <strong>Chrome</strong>.</p></div>
          <div><span>2</span><p>Touche le menu <strong>⋮</strong> en haut à droite.</p></div>
          <div><span>3</span><p>Choisis <strong>« Ajouter à l’écran d’accueil »</strong> ou « Installer l’application ».</p></div>
          <div><span>4</span><p>Confirme : l’app s’ouvrira en plein écran, comme une vraie application.</p></div>
        </div>
        <div className="info-banner">
          <ShieldCheck size={18} />
          <p>L’installation n’envoie aucune donnée. Tes cours et ta clé restent sur ton téléphone.</p>
        </div>
      </Modal>

      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
    </div>
  )
}

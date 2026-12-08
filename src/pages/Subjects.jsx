import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ChevronRight,
  Layers,
  Plus,
  Search,
  Settings,
  Sparkles,
  X,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  plural,
  subjectCounters,
  withAlpha,
} from '../lib/utils'
import { SUBJECT_COLORS, SUBJECT_ICONS } from '../lib/constants'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

export default function Subjects() {
  const {
    subjects,
    chapters,
    cards,
    now,
    createSubject,
    toast,
  } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [color, setColor] = useState(SUBJECT_COLORS[0].value)
  const [icon, setIcon] = useState(SUBJECT_ICONS[0])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return [...subjects]
      .filter((subject) => !term || subject.name.toLowerCase().includes(term))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  }, [subjects, query])

  const startCreate = () => {
    setName('')
    setColor(SUBJECT_COLORS[0].value)
    setIcon(SUBJECT_ICONS[0])
    setError('')
    setOpen(true)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Donne un nom à ta matière.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const subject = await createSubject({ name, color, icon })
      setOpen(false)
      toast(`Matière « ${subject.name} » créée.`, 'success')
      navigate(`/matieres/${subject.id}`)
    } catch (err) {
      setError(err?.message || 'Impossible de créer cette matière.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="subjects-page">
      <header className="top-page-head">
        <div>
          <p className="eyebrow">Ton programme</p>
          <h1>Matières</h1>
          <p className="page-subtitle">Chaque matière, un territoire à conquérir.</p>
        </div>
        <Link to="/profil" className="icon-btn" aria-label="Ouvrir les paramètres">
          <Settings size={21} />
        </Link>
      </header>

      <div className="search-row">
        <label className="search-field">
          <Search size={19} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une matière…"
            aria-label="Rechercher une matière"
          />
          {query && (
            <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Effacer la recherche">
              <X size={16} />
            </button>
          )}
        </label>
        <button type="button" className="btn btn-primary btn-new-subject" onClick={startCreate}>
          <Plus size={19} /> Nouvelle matière
        </button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Crée ta première matière"
          text="Une matière regroupe tes chapitres, flashcards, QCM et examens. Par exemple : Droit, Maths, Histoire…"
          action={(
            <div className="button-row">
              <button type="button" className="btn btn-primary" onClick={startCreate}>
                <Plus size={18} /> Créer une matière
              </button>
              <Link to="/importer" className="btn btn-ghost">Importer directement</Link>
            </div>
          )}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Aucun résultat"
          text={`Aucune matière ne correspond à « ${query} ».`}
          action={<button type="button" className="btn btn-soft" onClick={() => setQuery('')}>Tout afficher</button>}
        />
      ) : (
        <>
          <div className="section-count">
            <span>{plural(filtered.length, 'matière')}</span>
            <span className="counter-muted">
              {plural(chapters.length, 'chapitre')} · {plural(cards.length, 'carte')}
            </span>
          </div>
          <div className="subjects-grid">
            {filtered.map((subject) => {
              const counters = subjectCounters(subject.id, chapters, cards, now)
              return (
                <Link
                  key={subject.id}
                  to={`/matieres/${subject.id}`}
                  className="subject-card"
                  style={{ '--subject': subject.color }}
                >
                  <div className="subject-card-top">
                    <SubjectIcon icon={subject.icon} color={subject.color} size="lg" />
                    <span className="subject-arrow"><ChevronRight size={19} /></span>
                  </div>
                  <div className="subject-card-body">
                    <h2>{subject.name}</h2>
                    <p>{plural(counters.chapters, 'chapitre')} · {plural(counters.cards, 'carte')}</p>
                  </div>
                  <div className="subject-metrics">
                    <span className={counters.due ? 'metric-due' : ''}>
                      <span className="metric-dot" style={{ background: counters.due ? 'var(--pink)' : 'var(--green)' }} />
                      {counters.due ? `${counters.due} à revoir` : 'Tout est à jour'}
                    </span>
                    <span>{counters.lessons}/{counters.chapters} leçons</span>
                  </div>
                  <div className="subject-progress">
                    <div className="subject-progress-label">
                      <span>Préparation</span>
                      <strong>{counters.progress} %</strong>
                    </div>
                    <ProgressBar value={counters.progress} color={subject.color} height={8} />
                  </div>
                  <span
                    className="subject-glow"
                    style={{ background: withAlpha(subject.color, 0.22) }}
                    aria-hidden="true"
                  />
                </Link>
              )
            })}
            <button type="button" className="subject-card subject-card-new" onClick={startCreate}>
              <span className="add-subject-icon"><Plus size={28} /></span>
              <strong>Nouvelle matière</strong>
              <small>Ajoute un nouveau terrain de jeu</small>
            </button>
          </div>
        </>
      )}

      {subjects.length > 0 && (
        <Link to="/importer" className="subjects-import-banner">
          <span className="banner-icon"><Layers size={21} /></span>
          <span>
            <strong>Un nouveau cours à transformer ?</strong>
            <small>PDF ou photo → leçon, cartes, QCM, podcast.</small>
          </span>
          <ArrowRight size={19} />
        </Link>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nouvelle matière"
        subtitle="Choisis un nom, une couleur et une icône."
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Annuler</button>
            <button type="submit" form="new-subject-form" className="btn btn-primary" disabled={saving}>
              <Plus size={18} /> Créer la matière
            </button>
          </>
        )}
      >
        <form id="new-subject-form" onSubmit={submit} className="form-stack">
          <div className="subject-preview">
            <SubjectIcon icon={icon} color={color} size="xl" />
            <div>
              <span>Nouvelle matière</span>
              <strong>{name || 'Ton titre apparaîtra ici'}</strong>
            </div>
          </div>

          <label className="field">
            <span>Nom de la matière</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex. Sciences cognitives"
              maxLength={60}
            />
          </label>

          <div className="field">
            <span>Couleur</span>
            <div className="color-swatches">
              {SUBJECT_COLORS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className={`color-swatch${color === item.value ? ' is-active' : ''}`}
                  style={{ background: item.value }}
                  onClick={() => setColor(item.value)}
                  aria-label={item.name}
                />
              ))}
            </div>
          </div>

          <div className="field">
            <span>Icône</span>
            <div className="icon-picker">
              {SUBJECT_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  className={`icon-pick${icon === iconName ? ' is-active' : ''}`}
                  onClick={() => setIcon(iconName)}
                  aria-label={`Icône ${iconName}`}
                >
                  <SubjectIcon icon={iconName} color={color} size="sm" />
                </button>
              ))}
            </div>
          </div>

          {error && <div className="inline-alert inline-alert-error">{error}</div>}
        </form>
      </Modal>
    </div>
  )
}

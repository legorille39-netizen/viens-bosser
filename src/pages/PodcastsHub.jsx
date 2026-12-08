import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Headphones,
  PlayCircle,
  Sparkles,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { formatMinutes, plural, withAlpha } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import PodcastPlayer from '../components/PodcastPlayer'
import SubjectIcon from '../components/SubjectIcon'

export default function PodcastsHub() {
  const { chapters, subjects } = useApp()
  const [selectedId, setSelectedId] = useState(null)

  const episodes = useMemo(() => chapters
    .filter((chapter) => chapter.podcast?.script)
    .map((chapter) => ({
      ...chapter,
      subject: subjects.find((subject) => subject.id === chapter.subjectId),
    })), [chapters, subjects])

  const active = episodes.find((chapter) => chapter.id === selectedId) || episodes[0]

  const selectEpisode = (id) => {
    setSelectedId(id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="hub-page">
      <PageHeader
        title="Podcasts"
        eyebrow="Écouter"
        subtitle="Une capsule audio par chapitre, lue par une voix française."
        back
        backTo="/reviser"
        actions={(
          <span className="pill pill-yellow"><Headphones size={13} /> {episodes.length} épisodes</span>
        )}
      />

      {!episodes.length ? (
        <EmptyState
          icon={Headphones}
          title="Aucun podcast pour l’instant"
          text="Importe un cours : Gemini écrit un script oral pour réviser les yeux fermés, ou presque."
          action={<Link to="/importer" className="btn btn-primary"><Sparkles size={18} /> Importer un cours</Link>}
        />
      ) : (
        <>
          {episodes.length > 1 && (
            <div className="chapter-pill-row podcast-selector" role="tablist" aria-label="Choisir un podcast">
              {episodes.map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  role="tab"
                  aria-selected={active?.id === chapter.id}
                  className={`chapter-pill${active?.id === chapter.id ? ' is-active' : ''}`}
                  onClick={() => selectEpisode(chapter.id)}
                >
                  {chapter.title}
                </button>
              ))}
            </div>
          )}

          <PodcastPlayer
            key={active?.id}
            podcast={active?.podcast}
            chapterTitle={active?.title}
            subjectName={active?.subject?.name}
          />

          <section className="hub-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Headphones size={14} /> La bibliothèque</p>
                <h2>Tous les épisodes</h2>
              </div>
              <span className="section-hint">{plural(episodes.length, 'capsule')}</span>
            </div>
            <div className="podcast-list">
              {episodes.map((chapter, index) => (
                <div
                  key={chapter.id}
                  className={`podcast-row card${active?.id === chapter.id ? ' is-active' : ''}`}
                >
                  <span
                    className="podcast-row-cover"
                    style={{
                      color: chapter.subject?.color || '#8b5cf6',
                      background: withAlpha(chapter.subject?.color || '#8b5cf6', 0.18),
                    }}
                  >
                    <Headphones size={22} />
                  </span>
                  <div className="podcast-row-body">
                    <span className="podcast-row-meta">
                      Épisode {index + 1} · {chapter.subject?.name || 'Matière'}
                    </span>
                    <h3>{chapter.podcast.title || chapter.title}</h3>
                    <p>
                      <Clock size={13} /> {formatMinutes(chapter.podcast.estimatedMinutes || 3)}
                      {active?.id === chapter.id ? ' · En lecture' : ''}
                    </p>
                  </div>
                  <div className="podcast-row-actions">
                    {active?.id === chapter.id ? (
                      <span className="pill pill-green"><CheckCircle2 size={12} /> Sélectionné</span>
                    ) : (
                      <button type="button" className="icon-btn" onClick={() => selectEpisode(chapter.id)} aria-label={`Écouter ${chapter.title}`}>
                        <PlayCircle size={21} />
                      </button>
                    )}
                    <Link to={`/chapitre/${chapter.id}/podcast`} className="icon-btn" aria-label="Ouvrir la page du podcast">
                      <ArrowRight size={18} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <div className="hub-insight card">
            <span><SubjectIcon icon={active?.subject?.icon} color={active?.subject?.color} size="md" /></span>
            <div>
              <strong>Astuce d’écoute</strong>
              <p>Écoute une capsule après une séance de flashcards, puis explique à voix haute ce que tu retiens. La voix active une autre porte d’entrée.</p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

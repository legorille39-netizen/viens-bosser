import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ListFilter,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { formatMinutes, plural } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

const FILTERS = [
  { id: 'all', label: 'Toutes' },
  { id: 'todo', label: 'À lire' },
  { id: 'done', label: 'Terminées' },
]

export default function LessonsHub() {
  const { chapters, subjects } = useApp()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => chapters
    .filter((chapter) => (chapter.lesson || []).length)
    .map((chapter) => ({
      ...chapter,
      subject: subjects.find((subject) => subject.id === chapter.subjectId),
    }))
    .sort((a, b) => {
      if (a.lessonDone !== b.lessonDone) return a.lessonDone ? 1 : -1
      return (b.createdAt || 0) - (a.createdAt || 0)
    }), [chapters, subjects])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return rows.filter((chapter) => {
      if (filter === 'todo' && chapter.lessonDone) return false
      if (filter === 'done' && !chapter.lessonDone) return false
      if (!term) return true
      return chapter.title.toLowerCase().includes(term)
        || chapter.subject?.name?.toLowerCase().includes(term)
    })
  }, [rows, query, filter])

  const done = rows.filter((chapter) => chapter.lessonDone).length
  const percent = rows.length ? Math.round((done / rows.length) * 100) : 0

  return (
    <div className="hub-page">
      <PageHeader
        title="Leçons"
        eyebrow="Cours"
        subtitle="Comprendre avant de mémoriser. Chaque leçon se termine par une question éclair."
        back
        backTo="/reviser"
        actions={(
          <Link to="/importer" className="btn btn-primary btn-small">
            <Plus size={17} /> Importer
          </Link>
        )}
      />

      {!rows.length ? (
        <EmptyState
          icon={BookOpen}
          title="Aucune leçon pour l’instant"
          text="Importe un PDF ou une photo de cours : Gemini crée une leçon structurée en plusieurs étapes."
          action={<Link to="/importer" className="btn btn-primary"><Plus size={18} /> Importer un cours</Link>}
        />
      ) : (
        <>
          <section className="hub-hero">
            <div className="hub-hero-top">
              <span className="pill pill-violet"><Sparkles size={13} /> Ton programme</span>
              <span className="hub-hero-fraction">{done}/{rows.length} terminées</span>
            </div>
            <h2>{done === rows.length ? 'Toutes tes leçons sont lues.' : 'Une leçon à la fois.'}</h2>
            <p>
              {done === rows.length
                ? 'La prochaine étape, c’est de te tester : direction les flashcards et les QCM.'
                : 'Lire active la compréhension. Les questions éclair transforment cette lecture en mémoire.'}
            </p>
            <div className="hub-hero-progress">
              <ProgressBar value={percent} height={9} />
              <span>{percent} %</span>
            </div>
          </section>

          <div className="hub-toolbar">
            <label className="search-field hub-search">
              <Search size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher une leçon…"
                aria-label="Rechercher une leçon"
              />
              {query && (
                <button type="button" className="search-clear" onClick={() => setQuery('')} aria-label="Effacer">
                  <X size={15} />
                </button>
              )}
            </label>
            <div className="segmented-control hub-segments">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={filter === item.id ? 'is-active' : ''}
                  onClick={() => setFilter(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length ? (
            <div className="lesson-list">
              {filtered.map((chapter) => (
                <Link
                  key={chapter.id}
                  to={`/chapitre/${chapter.id}/lecon`}
                  className="lesson-row card"
                  style={{ '--subject': chapter.subject?.color || '#8b5cf6' }}
                >
                  <SubjectIcon icon={chapter.subject?.icon} color={chapter.subject?.color} size="md" />
                  <div className="lesson-row-body">
                    <div className="lesson-row-title">
                      <h3>{chapter.title}</h3>
                      {chapter.lessonDone ? (
                        <span className="pill pill-green"><CheckCircle2 size={12} /> Lue</span>
                      ) : (
                        <span className="pill pill-violet">À lire</span>
                      )}
                    </div>
                    <p>
                      {chapter.subject?.name || 'Matière'} · {plural(chapter.lesson.length, 'étape')}
                      {chapter.estimatedMinutes ? ` · ${formatMinutes(chapter.estimatedMinutes)}` : ''}
                    </p>
                    <div className="lesson-row-progress">
                      <ProgressBar value={chapter.lessonDone ? 100 : 0} color={chapter.subject?.color} height={5} />
                    </div>
                  </div>
                  <span className="lesson-row-cta">
                    {chapter.lessonDone ? 'Relire' : 'Lire'} <ArrowRight size={17} />
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ListFilter}
              title="Aucun résultat"
              text="Aucune leçon ne correspond à ces filtres."
              action={<button type="button" className="btn btn-soft" onClick={() => { setFilter('all'); setQuery('') }}>Tout afficher</button>}
            />
          )}

          <div className="hub-footnote">
            <Clock size={15} />
            <span>Environ {formatMinutes(rows.reduce((sum, chapter) => sum + (chapter.estimatedMinutes || chapter.lesson.length * 4), 0))} de leçons dans ton programme.</span>
          </div>
        </>
      )}
    </div>
  )
}

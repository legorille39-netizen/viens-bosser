import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowRight, Network, Sparkles } from 'lucide-react'
import { useApp } from '../state/AppContext'
import { withAlpha } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import MindMapSvg from '../components/MindMapSvg'
import PageHeader from '../components/PageHeader'
import SubjectIcon from '../components/SubjectIcon'

export default function SubjectMindmap() {
  const { subjectId } = useParams()
  const { subjects, chapters } = useApp()
  const subject = subjects.find((item) => item.id === subjectId)

  const mapChapters = useMemo(
    () => chapters.filter((chapter) => chapter.subjectId === subjectId && chapter.mindmap?.branches?.length),
    [chapters, subjectId],
  )
  const [selectedId, setSelectedId] = useState(null)
  const activeChapter = mapChapters.find((chapter) => chapter.id === selectedId) || mapChapters[0]

  if (!subject) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={Network}
          title="Matière introuvable"
          text="Cette matière a peut-être été supprimée."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  if (!mapChapters.length) {
    return (
      <div className="subject-subpage">
        <PageHeader
          title="Mindmaps"
          eyebrow={subject.name}
          subtitle="Relie les idées d’un seul coup d’œil."
          back
          backTo={`/matieres/${subject.id}`}
          actions={<SubjectIcon icon={subject.icon} color={subject.color} size="md" />}
        />
        <EmptyState
          icon={Network}
          title="Pas encore de carte mentale"
          text="Importe un cours : Gemini crée une mindmap avec les branches et sous-points essentiels du chapitre."
          action={(
            <div className="button-row">
              <Link to={`/importer?subject=${subject.id}`} className="btn btn-primary">Importer un cours</Link>
              <Link to={`/matieres/${subject.id}`} className="btn btn-ghost">Voir la matière</Link>
            </div>
          )}
        />
      </div>
    )
  }

  return (
    <div className="subject-subpage">
      <PageHeader
        title="Mindmaps"
        eyebrow={subject.name}
        subtitle="Une carte par chapitre. Pinche, glisse, explore."
        back
        backTo={`/matieres/${subject.id}`}
        actions={<SubjectIcon icon={subject.icon} color={subject.color} size="md" />}
      />

      <section
        className="mindmap-hero-head"
        style={{
          background: `radial-gradient(circle at 90% 0%, ${withAlpha(subject.color, 0.3)}, transparent 55%), var(--surface)`,
        }}
      >
        <span className="pill" style={{ background: withAlpha(subject.color, 0.16), color: subject.color }}>
          <Network size={13} /> {mapChapters.length} carte{mapChapters.length > 1 ? 's' : ''} mentale{mapChapters.length > 1 ? 's' : ''}
        </span>
        <h2>{activeChapter?.mindmap?.title || activeChapter?.title}</h2>
        <p>{activeChapter?.summary || 'Les idées clés reliées en un coup d’œil.'}</p>
      </section>

      {mapChapters.length > 1 && (
        <div className="chapter-pill-row" role="tablist" aria-label="Choisir un chapitre">
          {mapChapters.map((chapter) => (
            <button
              key={chapter.id}
              type="button"
              role="tab"
              aria-selected={activeChapter?.id === chapter.id}
              className={`chapter-pill${activeChapter?.id === chapter.id ? ' is-active' : ''}`}
              onClick={() => setSelectedId(chapter.id)}
            >
              {chapter.title}
            </button>
          ))}
        </div>
      )}

      <MindMapSvg
        key={activeChapter?.id}
        mindmap={activeChapter?.mindmap}
        accentColor={subject.color}
        height={520}
      />

      <div className="subject-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><Sparkles size={14} /> Pour aller plus loin</p>
            <h2>Les branches du chapitre</h2>
          </div>
          <Link to={`/chapitre/${activeChapter?.id}`} className="text-link">
            Ouvrir le chapitre <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mindmap-legend card">
          <div className="mindmap-branch-list">
            {(activeChapter?.mindmap?.branches || []).map((branch, index) => (
              <div key={`${branch.title}-${index}`} className="mindmap-branch-item">
                <span className="mindmap-branch-index">{String(index + 1).padStart(2, '0')}</span>
                <div>
                  <strong>{branch.title}</strong>
                  <p>{(branch.children || []).join(' · ')}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

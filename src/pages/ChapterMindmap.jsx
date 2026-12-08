import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Hand, Network } from 'lucide-react'
import { useApp } from '../state/AppContext'
import EmptyState from '../components/EmptyState'
import MindMapSvg from '../components/MindMapSvg'

export default function ChapterMindmap() {
  const { chapterId } = useParams()
  const { chapters, subjects } = useApp()
  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={Network}
          title="Chapitre introuvable"
          text="Cette carte mentale n’est plus disponible."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  return (
    <div className="mindmap-page">
      <header className="subpage-top">
        <Link to={`/chapitre/${chapter.id}`} className="icon-btn" aria-label="Retour au chapitre">
          <ArrowLeft size={21} />
        </Link>
        <span className="subpage-subject"><Network size={15} /> Mindmap</span>
        <span className="subpage-spacer" />
        <span className="pill pill-blue"><Hand size={12} /> Pinch & glide</span>
      </header>

      <div className="quiz-page-head">
        <p className="eyebrow">{subject?.name || 'Carte mentale'} · {chapter.title}</p>
        <h1>{chapter.mindmap?.title || 'Ta carte mentale'}</h1>
        <p className="page-subtitle">
          Une vue d’ensemble pour relier les idées. Pinche pour zoomer, glisse pour explorer.
        </p>
      </div>

      <MindMapSvg
        mindmap={chapter.mindmap}
        accentColor={subject?.color || '#8b5cf6'}
        height={500}
      />

      {(chapter.mindmap?.branches || []).length > 0 && (
        <section className="mindmap-legend card">
          <h3>Les branches du chapitre</h3>
          <div className="mindmap-branch-list">
            {chapter.mindmap.branches.map((branch, index) => (
              <div key={`${branch.title}-${index}`} className="mindmap-branch-item">
                <span className="mindmap-branch-dot" />
                <div>
                  <strong>{branch.title}</strong>
                  <p>{(branch.children || []).join(' · ')}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

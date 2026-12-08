import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Headphones } from 'lucide-react'
import { useApp } from '../state/AppContext'
import EmptyState from '../components/EmptyState'
import PodcastPlayer from '../components/PodcastPlayer'

export default function ChapterPodcast() {
  const { chapterId } = useParams()
  const { chapters, subjects } = useApp()
  const chapter = chapters.find((item) => item.id === chapterId)
  const subject = subjects.find((item) => item.id === chapter?.subjectId)

  if (!chapter) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={Headphones}
          title="Chapitre introuvable"
          text="Ce podcast n’est plus disponible."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  return (
    <div className="podcast-page-wrap">
      <header className="subpage-top">
        <Link to={`/chapitre/${chapter.id}`} className="icon-btn" aria-label="Retour au chapitre">
          <ArrowLeft size={21} />
        </Link>
        <span className="subpage-subject"><Headphones size={15} /> Podcast</span>
        <span className="subpage-spacer" />
      </header>

      <div className="quiz-page-head">
        <p className="eyebrow">{subject?.name || 'Révision'} · {chapter.title}</p>
        <h1>Écoute ton cours</h1>
        <p className="page-subtitle">
          Une voix française lit l’essentiel. Mets en pause, ralentis ou réécoute un passage.
        </p>
      </div>

      <PodcastPlayer
        podcast={chapter.podcast}
        chapterTitle={chapter.title}
        subjectName={subject?.name}
      />
    </div>
  )
}

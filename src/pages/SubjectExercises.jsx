import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  Filter,
  PencilRuler,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { plural } from '../lib/utils'
import ApiSettingsModal from '../components/ApiSettingsModal'
import EmptyState from '../components/EmptyState'
import ExerciseItem from '../components/ExerciseItem'
import ExerciseModal from '../components/ExerciseModal'
import PageHeader from '../components/PageHeader'
import SubjectIcon from '../components/SubjectIcon'

export default function SubjectExercises() {
  const { subjectId } = useParams()
  const { subjects, chapters, settings } = useApp()
  const [exerciseOpen, setExerciseOpen] = useState(false)
  const [apiOpen, setApiOpen] = useState(false)
  const [filter, setFilter] = useState('all')

  const subject = subjects.find((item) => item.id === subjectId)
  const subjectChapters = useMemo(
    () => chapters.filter((chapter) => chapter.subjectId === subjectId),
    [chapters, subjectId],
  )

  const allExercises = useMemo(() => {
    const list = []
    for (const chapter of subjectChapters) {
      for (const [index, exercise] of (chapter.exercises || []).entries()) {
        list.push({
          ...exercise,
          chapterId: chapter.id,
          chapterTitle: chapter.title,
          chapterIndex: index,
        })
      }
    }
    return list
  }, [subjectChapters])

  const filtered = filter === 'all'
    ? allExercises
    : allExercises.filter((exercise) => exercise.chapterId === filter)

  if (!subject) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={PencilRuler}
          title="Matière introuvable"
          text="Cette matière a peut-être été supprimée."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  return (
    <div className="subject-subpage">
      <PageHeader
        title="Exercices et TD"
        eyebrow={subject.name}
        subtitle="Appliquer pour retenir. Indices et corrigés toujours disponibles."
        back
        backTo={`/matieres/${subject.id}`}
        actions={<SubjectIcon icon={subject.icon} color={subject.color} size="md" />}
      />

      {!subjectChapters.length ? (
        <EmptyState
          icon={PencilRuler}
          title="Aucun chapitre pour l’instant"
          text="Les exercices se rattachent à un chapitre. Importe d’abord un cours ou crée un chapitre vide."
          action={(
            <div className="button-row">
              <Link to={`/importer?subject=${subject.id}`} className="btn btn-primary">Importer un cours</Link>
              <Link to={`/matieres/${subject.id}`} className="btn btn-ghost">Créer un chapitre</Link>
            </div>
          )}
        />
      ) : (
        <>
          <section className="exercise-hero card">
            <div>
              <span className="pill pill-yellow"><Target size={13} /> Entraînement actif</span>
              <h2>{plural(allExercises.length, 'exercice')} pour {subject.name}</h2>
              <p>
                Cherche d’abord sans le corrigé. L’effort de récupération est ce qui construit la mémoire ;
                le corrigé sert à vérifier, pas à contourner.
              </p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => setExerciseOpen(true)}>
              <Plus size={18} /> Ajouter des exercices
            </button>
          </section>

          {allExercises.length > 0 && (
            <div className="chapter-pill-row filter-row" aria-label="Filtrer par chapitre">
              <button
                type="button"
                className={`chapter-pill${filter === 'all' ? ' is-active' : ''}`}
                onClick={() => setFilter('all')}
              >
                <Filter size={13} /> Tous
              </button>
              {subjectChapters.filter((chapter) => (chapter.exercises || []).length).map((chapter) => (
                <button
                  key={chapter.id}
                  type="button"
                  className={`chapter-pill${filter === chapter.id ? ' is-active' : ''}`}
                  onClick={() => setFilter(chapter.id)}
                >
                  {chapter.title}
                </button>
              ))}
            </div>
          )}

          {filtered.length > 0 ? (
            <div className="exercise-list">
              {filtered.map((exercise, index) => (
                <ExerciseItem
                  key={`${exercise.chapterId}-${exercise.id || index}`}
                  exercise={exercise}
                  index={index}
                  chapterTitle={exercise.chapterTitle}
                />
              ))}
            </div>
          ) : allExercises.length > 0 ? (
            <EmptyState
              icon={PencilRuler}
              title="Aucun exercice dans ce chapitre"
              text="Change de filtre ou ajoute des exercices à ce chapitre avec Gemini."
              action={<button type="button" className="btn btn-primary" onClick={() => setExerciseOpen(true)}>Ajouter des exercices</button>}
            />
          ) : (
            <div className="exercise-empty card">
              <span><PencilRuler size={24} /></span>
              <div>
                <h3>Pas encore d’exercices</h3>
                <p>
                  {settings.apiKey
                    ? 'Gemini peut créer quatre exercices progressifs avec corrigés pour n’importe quel chapitre.'
                    : 'Ajoute ta clé Gemini gratuite pour générer des exercices, ou saisis-les à la main.'}
                </p>
              </div>
              <button type="button" className="btn btn-soft btn-small" onClick={() => setExerciseOpen(true)}>
                <Sparkles size={16} /> Créer
              </button>
            </div>
          )}

          <div className="chapter-next card">
            <span className="chapter-next-icon"><PencilRuler size={22} /></span>
            <div>
              <strong>Une erreur corrigée vaut une page relue</strong>
              <p>Note ce qui te bloque, refais l’exercice demain sans regarder, puis vérifie. L’écart te dira où progresser.</p>
            </div>
            <Link to={`/matieres/${subject.id}/flashcards`} className="btn btn-soft btn-small">
              Flashcards <ArrowRight size={16} />
            </Link>
          </div>
        </>
      )}

      <ExerciseModal
        open={exerciseOpen}
        onClose={() => setExerciseOpen(false)}
        subject={subject}
        chapters={subjectChapters}
        onConfigureApi={() => setApiOpen(true)}
      />
      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />
    </div>
  )
}

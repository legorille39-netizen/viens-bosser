import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ListChecks,
  RotateCcw,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import { plural } from '../lib/utils'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

function scoreTone(score) {
  if (score >= 75) return 'good'
  if (score >= 50) return 'mid'
  return 'low'
}

export default function QcmHub() {
  const { chapters, subjects } = useApp()

  const rows = useMemo(() => chapters
    .filter((chapter) => (chapter.qcm || []).length)
    .map((chapter) => ({
      ...chapter,
      subject: subjects.find((subject) => subject.id === chapter.subjectId),
      stats: chapter.qcmStats || {},
    }))
    .sort((a, b) => (b.stats.lastAttemptAt || 0) - (a.stats.lastAttemptAt || 0)),
  [chapters, subjects])

  const totalQuestions = rows.reduce((sum, chapter) => sum + chapter.qcm.length, 0)
  const attempted = rows.filter((chapter) => chapter.stats.attempts > 0)
  const average = attempted.length
    ? Math.round(attempted.reduce((sum, chapter) => sum + (chapter.stats.bestScore || 0), 0) / attempted.length)
    : 0

  return (
    <div className="hub-page">
      <PageHeader
        title="QCM"
        eyebrow="Entraînement"
        subtitle="Choisir la bonne réponse, comprendre l’erreur, la transformer en carte."
        back
        backTo="/reviser"
        actions={(
          <Link to="/reviser/flashcards" className="btn btn-soft btn-small">
            Flashcards <ArrowRight size={16} />
          </Link>
        )}
      />

      {!rows.length ? (
        <EmptyState
          icon={ListChecks}
          title="Aucun QCM pour l’instant"
          text="Importe un cours : Gemini crée des questions à quatre choix avec une explication pour chacune."
          action={<Link to="/importer" className="btn btn-primary"><Sparkles size={18} /> Importer un cours</Link>}
        />
      ) : (
        <>
          <section className="hub-hero hub-hero-pink">
            <div className="hub-hero-top">
              <span className="pill pill-pink"><ListChecks size={13} /> Quiz disponibles</span>
              <span className="hub-hero-fraction">{attempted.length}/{rows.length} testés</span>
            </div>
            <h2>{totalQuestions} questions pour te tester.</h2>
            <p>
              Chaque mauvaise réponse rejoint automatiquement tes flashcards, avec la bonne réponse
              et l’explication. Tu ne perds jamais une erreur.
            </p>
            <div className="hub-stat-pills">
              <span><strong>{average} %</strong> score moyen</span>
              <span><strong>{attempted.length}</strong> chapitres testés</span>
              <span><strong>{rows.reduce((sum, chapter) => sum + (chapter.stats.attempts || 0), 0)}</strong> tentatives</span>
            </div>
          </section>

          <div className="qcm-list">
            {rows.map((chapter) => {
              const tone = scoreTone(chapter.stats.bestScore || 0)
              const hasAttempt = chapter.stats.attempts > 0
              return (
                <Link
                  key={chapter.id}
                  to={`/chapitre/${chapter.id}/qcm`}
                  className="qcm-row card"
                >
                  <span
                    className="qcm-row-icon"
                    style={{ color: chapter.subject?.color, background: `${chapter.subject?.color || '#8b5cf6'}22` }}
                  >
                    <ListChecks size={21} />
                  </span>
                  <div className="qcm-row-body">
                    <div className="qcm-row-title">
                      <h3>{chapter.title}</h3>
                      {hasAttempt ? (
                        <span className={`pill pill-score tone-${tone}`}>
                          {tone === 'good' ? <Trophy size={12} /> : <RotateCcw size={12} />}
                          {chapter.stats.bestScore || 0} %
                        </span>
                      ) : (
                        <span className="pill pill-violet">Nouveau</span>
                      )}
                    </div>
                    <p>
                      {chapter.subject?.name || 'Matière'} · {plural(chapter.qcm.length, 'question')}
                      {hasAttempt ? ` · ${plural(chapter.stats.attempts, 'tentative')}` : ''}
                    </p>
                    <div className="qcm-row-progress">
                      <ProgressBar
                        value={hasAttempt ? chapter.stats.bestScore || 0 : 0}
                        color={chapter.subject?.color}
                        height={5}
                      />
                    </div>
                  </div>
                  <div className="qcm-row-right">
                    {hasAttempt && <span className="qcm-last">Dernier : {chapter.stats.lastScore ?? 0} %</span>}
                    <span className="btn btn-ghost btn-small">
                      {hasAttempt ? 'Retenter' : 'Commencer'} <ArrowRight size={16} />
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>

          {average >= 75 && (
            <div className="hub-insight card">
              <span><Award size={22} /></span>
              <div>
                <strong>Solide !</strong>
                <p>Ton meilleur score moyen dépasse 75 %. Continue à espacer les tests : c’est l’espacement qui fixe les acquis.</p>
              </div>
              <CheckCircle2 size={20} className="text-green" />
            </div>
          )}
        </>
      )}
    </div>
  )
}

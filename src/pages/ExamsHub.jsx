import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  GraduationCap,
  Loader2,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  countdownLabel,
  daysUntil,
  getUpcomingExams,
  plural,
  withAlpha,
} from '../lib/utils'
import AgendaWeek from '../components/AgendaWeek'
import EmptyState from '../components/EmptyState'
import PageHeader from '../components/PageHeader'
import SubjectIcon from '../components/SubjectIcon'

export default function ExamsHub() {
  const { subjects, chapters, updateSubject, toast } = useApp()
  const [draft, setDraft] = useState({})
  const [savingId, setSavingId] = useState('')

  const withDates = useMemo(() => subjects
    .filter((subject) => subject.examDate)
    .map((subject) => ({ ...subject, days: daysUntil(subject.examDate) }))
    .sort((a, b) => a.days - b.days), [subjects])
  const upcoming = withDates.filter((subject) => subject.days >= 0)
  const passed = withDates.filter((subject) => subject.days < 0)
  const undated = subjects.filter((subject) => !subject.examDate)
  const nextExam = getUpcomingExams(subjects, 1)[0]

  const valueFor = (subject) => draft[subject.id] ?? subject.examDate?.slice(0, 10) ?? ''

  const setDate = (subjectId, value) => {
    setDraft((current) => ({ ...current, [subjectId]: value }))
  }

  const saveDate = async (subject) => {
    setSavingId(subject.id)
    try {
      const value = valueFor(subject)
      await updateSubject(subject.id, { examDate: value })
      toast(value ? 'Date enregistrée dans l’agenda.' : 'Date retirée de l’agenda.', value ? 'success' : 'info')
    } catch (error) {
      toast(error?.message || 'Impossible d’enregistrer la date.', 'error')
    } finally {
      setSavingId('')
    }
  }

  return (
    <div className="hub-page exams-hub">
      <PageHeader
        title="Examens & agenda"
        eyebrow="Le jour J"
        subtitle="Une date par matière, un compte à rebours, et un plan pour ne pas y aller à l’aveugle."
        back
        backTo="/reviser"
      />

      {!subjects.length ? (
        <EmptyState
          icon={GraduationCap}
          title="Aucune matière planifiée"
          text="Crée une matière et ajoute sa date d’examen pour voir ton agenda se remplir."
          action={<Link to="/matieres" className="btn btn-primary"><Plus size={18} /> Créer une matière</Link>}
        />
      ) : (
        <>
          <section className="hub-hero hub-hero-yellow exams-hub-hero">
            <div className="hub-hero-top">
              <span className="pill pill-yellow"><CalendarDays size={13} /> Ton agenda</span>
              <span className="hub-hero-fraction">{plural(upcoming.length, 'examen à venir', 'examens à venir')}</span>
            </div>
            <h2>
              {nextExam
                ? `Prochain examen : ${nextExam.name}, ${nextExam.days === 0 ? 'aujourd’hui' : nextExam.days === 1 ? 'demain' : `dans ${nextExam.days} jours`}.`
                : 'Ajoute une date pour allumer le compte à rebours.'}
            </h2>
            <p>
              L’agenda rassemble les examens de toutes tes matières. Une date peut être modifiée à tout moment,
              directement ci-dessous.
            </p>
            <div className="hub-stat-pills">
              <span><strong>{upcoming.length}</strong> à venir</span>
              <span><strong>{passed.length}</strong> passés</span>
              <span><strong>{undated.length}</strong> sans date</span>
            </div>
          </section>

          <AgendaWeek />

          {upcoming.length > 0 && (
            <section className="hub-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><Target size={14} /> À préparer</p>
                  <h2>Examens à venir</h2>
                </div>
              </div>
              <div className="exam-manage-list">
                {upcoming.map((subject) => (
                  <article
                    key={subject.id}
                    className="exam-manage-card card"
                    style={{ '--subject': subject.color }}
                  >
                    <div className="exam-manage-main">
                      <SubjectIcon icon={subject.icon} color={subject.color} size="md" />
                      <div>
                        <div className="exam-manage-title">
                          <h3>{subject.name}</h3>
                          <span className="pill pill-yellow">{subject.days === 0 ? 'Aujourd’hui' : `J-${subject.days}`}</span>
                        </div>
                        <p>
                          {countdownLabel(subject.examDate)} · {plural(chapters.filter((chapter) => chapter.subjectId === subject.id).length, 'chapitre')}
                          {subject.examPredictions?.length
                            ? ` · ${subject.examPredictions.length} questions anticipées`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <div className="exam-manage-controls">
                      <input
                        type="date"
                        value={valueFor(subject)}
                        onChange={(event) => setDate(subject.id, event.target.value)}
                        aria-label={`Date d’examen de ${subject.name}`}
                      />
                      <button
                        type="button"
                        className="icon-btn exam-save-btn"
                        onClick={() => saveDate(subject)}
                        disabled={savingId === subject.id}
                        aria-label="Enregistrer la date"
                      >
                        {savingId === subject.id ? <Loader2 size={17} className="spin" /> : <Check size={17} />}
                      </button>
                      <Link to={`/matieres/${subject.id}/examen`} className="btn btn-soft btn-small">
                        <Sparkles size={15} /> Préparer <ChevronRight size={15} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {undated.length > 0 && (
            <section className="hub-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><CalendarDays size={14} /> À planifier</p>
                  <h2>Matières sans date</h2>
                </div>
              </div>
              <div className="exam-manage-list">
                {undated.map((subject) => (
                  <article key={subject.id} className="exam-manage-card card" style={{ '--subject': subject.color }}>
                    <div className="exam-manage-main">
                      <SubjectIcon icon={subject.icon} color={subject.color} size="md" />
                      <div>
                        <div className="exam-manage-title"><h3>{subject.name}</h3></div>
                        <p>Ajoute la date pour la voir dans ton agenda.</p>
                      </div>
                    </div>
                    <div className="exam-manage-controls">
                      <input
                        type="date"
                        value={valueFor(subject)}
                        onChange={(event) => setDate(subject.id, event.target.value)}
                        aria-label={`Ajouter une date d’examen pour ${subject.name}`}
                      />
                      <button
                        type="button"
                        className="btn btn-primary btn-small"
                        onClick={() => saveDate(subject)}
                        disabled={!valueFor(subject) || savingId === subject.id}
                      >
                        {savingId === subject.id ? <Loader2 size={16} className="spin" /> : <Plus size={16} />}
                        Ajouter
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {passed.length > 0 && (
            <section className="hub-section">
              <div className="section-heading">
                <div>
                  <p className="eyebrow"><GraduationCap size={14} /> Déjà passés</p>
                  <h2>Examens passés</h2>
                </div>
              </div>
              <div className="exam-passed-list">
                {passed.map((subject) => (
                  <Link
                    key={subject.id}
                    to={`/matieres/${subject.id}/examen`}
                    className="exam-passed card"
                    style={{ background: `linear-gradient(120deg, ${withAlpha(subject.color, 0.12)}, transparent), var(--surface)` }}
                  >
                    <SubjectIcon icon={subject.icon} color={subject.color} size="sm" />
                    <div><strong>{subject.name}</strong><small>Terminé</small></div>
                    <span>{subject.days === 0 ? 'Aujourd’hui' : `Il y a ${Math.abs(subject.days)} j`}</span>
                    <ArrowRight size={16} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <div className="hub-insight card">
            <span><CalendarDays size={22} /></span>
            <div>
              <strong>Une date, pas une sentence</strong>
              <p>L’agenda sert à espacer les rappels, pas à stresser. Ajoute aussi des séances courtes : c’est elles qui font la différence.</p>
            </div>
            <Link to="/reviser/session" className="btn btn-soft btn-small">Réviser</Link>
          </div>
        </>
      )}
    </div>
  )
}

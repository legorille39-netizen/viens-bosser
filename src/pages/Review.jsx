import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Brain,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  GraduationCap,
  Headphones,
  Layers,
  ListChecks,
  Mic,
  Network,
  PencilRuler,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  buildWeekActivity,
  cardsForChapter,
  computeGlobalStats,
  dueCards,
  firstName,
  getUpcomingExams,
  initials,
  subjectCounters,
  truncate,
} from '../lib/utils'
import AgendaWeek from '../components/AgendaWeek'
import EmptyState from '../components/EmptyState'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

const TABS = [
  { id: 'seance', label: 'Ma séance', icon: Sparkles },
  { id: 'explorer', label: 'Explorer', icon: Compass },
  { id: 'cerveau', label: 'Mon cerveau', icon: Brain },
]

export default function Review() {
  const {
    settings,
    subjects,
    chapters,
    cards,
    activities,
    dueCount,
    now,
  } = useApp()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('onglet')
  const tab = TABS.some((item) => item.id === tabParam) ? tabParam : 'seance'

  const stats = computeGlobalStats({ cards, activities, chapters, settings })
  const upcoming = getUpcomingExams(subjects, 3)

  const dueByChapter = useMemo(() => chapters
    .map((chapter) => {
      const chapterCards = cardsForChapter(cards, chapter.id)
      const chapterDue = dueCards(chapterCards, now)
      return {
        chapter,
        subject: subjects.find((subject) => subject.id === chapter.subjectId),
        due: chapterDue.length,
        total: chapterCards.length,
      }
    })
    .filter((item) => item.due > 0)
    .sort((a, b) => b.due - a.due), [chapters, cards, subjects, now])

  const focusChapter = dueByChapter[0]?.chapter || chapters[0]
  const mindmapSubject = subjects.find((subject) => chapters.some(
    (chapter) => chapter.subjectId === subject.id && chapter.mindmap?.branches?.length,
  ))
  const exerciseSubject = subjects.find((subject) => chapters.some(
    (chapter) => chapter.subjectId === subject.id && (chapter.exercises || []).length,
  ))

  const quicksheets = useMemo(() => chapters.flatMap((chapter) => {
    const subject = subjects.find((item) => item.id === chapter.subjectId)
    return (chapter.fiches || []).map((fiche, index) => ({
      ...fiche,
      key: `${chapter.id}-${index}`,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      subjectName: subject?.name,
      subjectColor: subject?.color || '#8b5cf6',
    }))
  }).slice(0, 8), [chapters, subjects])

  const totalQcm = chapters.reduce((sum, chapter) => sum + (chapter.qcm || []).length, 0)
  const totalExercises = chapters.reduce((sum, chapter) => sum + (chapter.exercises || []).length, 0)
  const totalPodcasts = chapters.filter((chapter) => chapter.podcast?.script).length
  const totalMindmaps = chapters.filter((chapter) => chapter.mindmap?.branches?.length).length
  const lessonsCount = chapters.filter((chapter) => (chapter.lesson || []).length).length
  const examsCount = subjects.filter((subject) => subject.examDate).length

  const week = buildWeekActivity(activities, 7)
  const weekMax = Math.max(1, stats.goal, ...week.map((day) => day.count))

  const switchTab = (id) => {
    setSearchParams({ onglet: id }, { replace: true })
  }

  return (
    <div className="review-page">
      <header className="top-page-head review-head">
        <div>
          <p className="eyebrow">Ta mémoire</p>
          <h1>Réviser</h1>
          <p className="page-subtitle">
            {firstName(settings.name) ? `${firstName(settings.name)}, ` : ''}
            le bon rappel, au bon moment.
          </p>
        </div>
        <div className="review-head-side">
          <span className="pill pill-yellow"><Flame size={14} /> {stats.streak} j</span>
          <Link to="/profil" className="avatar avatar-home" aria-label="Ouvrir mon profil">
            {initials(settings.name)}
          </Link>
        </div>
      </header>

      <nav className="review-tabs" aria-label="Sections de révision">
        {TABS.map((item) => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              type="button"
              className={`review-tab${tab === item.id ? ' is-active' : ''}`}
              onClick={() => switchTab(item.id)}
              aria-current={tab === item.id ? 'page' : undefined}
            >
              <Icon size={17} />
              {item.label}
              {item.id === 'seance' && dueCount > 0 && <span className="review-tab-badge">{dueCount > 99 ? '99+' : dueCount}</span>}
            </button>
          )
        })}
      </nav>

      {tab === 'seance' && (
        <div className="review-tab-content">
          <section className="review-hero">
            <div className="review-hero-copy">
              <span className="hero-pill"><Sparkles size={14} /> Ta séance du jour</span>
              <h2>
                {dueCount
                  ? `${dueCount} carte${dueCount > 1 ? 's' : ''} prête${dueCount > 1 ? 's' : ''} à être rappelée${dueCount > 1 ? 's' : ''}.`
                  : 'Tout est à jour. Ta mémoire respire.'}
              </h2>
              <p>
                {dueCount
                  ? 'Cinq à dix minutes suffisent. Chaque rappel juste avant l’oubli rend l’oubli suivant plus lent.'
                  : chapters.length
                    ? 'Tu peux explorer une leçon, faire un QCM ou écouter un podcast. Le prochain rappel arrivera au bon moment.'
                    : 'Commence par importer un cours. L’IA prépare tout le reste.'}
              </p>
              <div className="review-hero-actions">
                {dueCount > 0 ? (
                  <Link to="/reviser/session" className="btn btn-dark btn-lg">
                    <Play size={18} fill="currentColor" /> Commencer la séance
                  </Link>
                ) : cards.length ? (
                  <Link to="/reviser/session?mode=all" className="btn btn-dark btn-lg">
                    <Layers size={18} /> Révision libre
                  </Link>
                ) : (
                  <Link to="/importer" className="btn btn-dark btn-lg">
                    <Sparkles size={18} /> Importer un cours
                  </Link>
                )}
                <Link to="/reviser/flashcards" className="hero-link">
                  Tout le paquet <ArrowRight size={15} />
                </Link>
              </div>
              <div className="review-hero-mini">
                <span><Flame size={14} /> Série de {stats.streak} j</span>
                <span><Clock size={14} /> Objectif {stats.todayCount}/{stats.goal}</span>
                <span><Trophy size={14} /> {stats.mastered} maîtrisées</span>
              </div>
            </div>
            <div className="review-orb-wrap">
              <div
                className="review-orb"
                style={{ '--value': `${cards.length ? Math.round((stats.mastered / cards.length) * 100) : 0}%` }}
              >
                <div className="review-orb-inner">
                  <Brain size={26} />
                  <strong>{cards.length ? `${Math.round((stats.mastered / cards.length) * 100)}%` : '0%'}</strong>
                  <span>maîtrisé</span>
                </div>
              </div>
              <span className="review-orb-caption">{cards.length} cartes en mémoire</span>
            </div>
          </section>

          {!chapters.length ? (
            <EmptyState
              icon={Layers}
              title="Ta séance sera belle ici"
              text="Un PDF ou une photo suffit pour créer ton premier chapitre, ses cartes et ses QCM."
              action={<Link to="/importer" className="btn btn-primary"><Sparkles size={18} /> Importer un cours</Link>}
            />
          ) : (
            <>
              <section className="review-training">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow"><Zap size={14} /> Choisis ton format</p>
                    <h2>Comment veux-tu réviser&nbsp;?</h2>
                  </div>
                </div>
                <div className="training-grid">
                  <Link to="/reviser/session" className="training-tile training-flash">
                    <span className="training-icon"><Layers size={22} /></span>
                    <strong>Flashcards</strong>
                    <small>{dueCount ? `${dueCount} cartes dues` : 'Révision libre'}</small>
                    <span className="training-arrow"><ArrowRight size={16} /></span>
                  </Link>
                  <Link to="/reviser/qcm" className="training-tile training-qcm">
                    <span className="training-icon"><ListChecks size={22} /></span>
                    <strong>QCM</strong>
                    <small>{totalQcm} questions</small>
                    <span className="training-arrow"><ArrowRight size={16} /></span>
                  </Link>
                  {focusChapter ? (
                    <Link to={`/chapitre/${focusChapter.id}/feynman`} className="training-tile training-feynman">
                      <span className="training-icon"><Mic size={22} /></span>
                      <strong>Feynman</strong>
                      <small>Explique avec tes mots</small>
                      <span className="training-arrow"><ArrowRight size={16} /></span>
                    </Link>
                  ) : (
                    <div className="training-tile training-feynman"><span className="training-icon"><Mic size={22} /></span><strong>Feynman</strong><small>Bientôt disponible</small></div>
                  )}
                  <Link to="/reviser/podcasts" className="training-tile training-podcast">
                    <span className="training-icon"><Headphones size={22} /></span>
                    <strong>Podcast</strong>
                    <small>{totalPodcasts} capsules</small>
                    <span className="training-arrow"><ArrowRight size={16} /></span>
                  </Link>
                </div>
              </section>

              <section className="review-due-section">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow"><Target size={14} /> Priorités</p>
                    <h2>{dueByChapter.length ? 'À revoir maintenant' : 'Rien n’est dû'}</h2>
                  </div>
                  <Link to="/reviser/flashcards" className="text-link">Tout voir <ArrowRight size={14} /></Link>
                </div>

                {dueByChapter.length ? (
                  <div className="review-due-list">
                    {dueByChapter.slice(0, 5).map(({ chapter, subject, due, total }) => (
                      <Link
                        key={chapter.id}
                        to={`/chapitre/${chapter.id}/flashcards`}
                        className="review-due-row card"
                      >
                        <SubjectIcon icon={subject?.icon} color={subject?.color} size="sm" />
                        <span className="review-due-body">
                          <strong>{chapter.title}</strong>
                          <small>{subject?.name || 'Matière'} · {total} cartes</small>
                        </span>
                        <span className="review-due-count">{due}</span>
                        <ChevronRight size={17} />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="review-clear card">
                    <span className="review-clear-icon"><CheckCircle2 size={24} /></span>
                    <div>
                      <strong>Ta mémoire est à jour pour aujourd’hui.</strong>
                      <p>Prochaine étape : une leçon qui te résiste, un QCM ou une capsule audio.</p>
                    </div>
                    <Link to="/reviser/qcm" className="btn btn-soft btn-small">QCM</Link>
                  </div>
                )}
              </section>

              <AgendaWeek />

              {upcoming.length > 0 && (
                <section className="review-exams">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow"><GraduationCap size={14} /> Prochains examens</p>
                      <h2>Le jour J approche</h2>
                    </div>
                    <Link to="/reviser/examen" className="text-link">Agenda <ArrowRight size={14} /></Link>
                  </div>
                  <div className="exam-mini-list">
                    {upcoming.map((exam) => (
                      <Link
                        key={exam.id}
                        to={`/matieres/${exam.id}/examen`}
                        className="exam-mini-card"
                        style={{ '--subject': exam.color }}
                      >
                        <span className="exam-mini-icon"><GraduationCap size={19} /></span>
                        <span className="exam-mini-text">
                          <strong>{exam.name}</strong>
                          <small>{exam.days === 0 ? 'Aujourd’hui' : exam.days === 1 ? 'Demain' : `Dans ${exam.days} jours`}</small>
                        </span>
                        <span className="exam-mini-days">J-{exam.days}</span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {tab === 'explorer' && (
        <div className="review-tab-content">
          <section className="explorer-head">
            <span className="pill pill-violet"><Compass size={13} /> Explorer</span>
            <h2>Ton programme, sous tous les angles.</h2>
            <p>Un format pour chaque envie : lire, tester, écouter, relier ou s’entraîner.</p>
          </section>

          {!chapters.length ? (
            <EmptyState
              icon={Compass}
              title="Rien à explorer pour l’instant"
              text="Importe un cours pour remplir cet espace de leçons, de cartes et de capsules."
              action={<Link to="/importer" className="btn btn-primary">Importer un cours</Link>}
            />
          ) : (
            <>
              <div className="explorer-grid">
                <Link to="/reviser/lecons" className="explorer-tile">
                  <span className="explorer-icon tone-violet"><BookOpen size={22} /></span>
                  <strong>Leçons</strong>
                  <small>{lessonsCount} chapitres à lire</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to="/reviser/qcm" className="explorer-tile">
                  <span className="explorer-icon tone-pink"><ListChecks size={22} /></span>
                  <strong>QCM</strong>
                  <small>{totalQcm} questions</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to="/reviser/flashcards" className="explorer-tile">
                  <span className="explorer-icon tone-green"><Layers size={22} /></span>
                  <strong>Flashcards</strong>
                  <small>{cards.length} cartes</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to="/reviser/podcasts" className="explorer-tile">
                  <span className="explorer-icon tone-yellow"><Headphones size={22} /></span>
                  <strong>Podcasts</strong>
                  <small>{totalPodcasts} capsules</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to={mindmapSubject ? `/matieres/${mindmapSubject.id}/mindmap` : '/matieres'} className="explorer-tile">
                  <span className="explorer-icon tone-blue"><Network size={22} /></span>
                  <strong>Mindmaps</strong>
                  <small>{totalMindmaps} cartes mentales</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to={exerciseSubject ? `/matieres/${exerciseSubject.id}/exercices` : '/matieres'} className="explorer-tile">
                  <span className="explorer-icon tone-orange"><PencilRuler size={22} /></span>
                  <strong>Exercices</strong>
                  <small>{totalExercises} TD</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to="/reviser/examen" className="explorer-tile">
                  <span className="explorer-icon tone-yellow"><CalendarDays size={22} /></span>
                  <strong>Examens</strong>
                  <small>{examsCount} dates planifiées</small>
                  <ChevronRight size={17} />
                </Link>
                <Link to="/importer" className="explorer-tile explorer-tile-new">
                  <span className="explorer-icon tone-violet"><Sparkles size={22} /></span>
                  <strong>Nouveau cours</strong>
                  <small>PDF ou photo → chapitre</small>
                  <ChevronRight size={17} />
                </Link>
              </div>

              {quicksheets.length > 0 && (
                <section className="review-quicksheets">
                  <div className="section-heading">
                    <div>
                      <p className="eyebrow"><Zap size={14} /> Fiches express</p>
                      <h2>Un dernier coup d’œil</h2>
                    </div>
                    <span className="section-hint">{quicksheets.length} fiches</span>
                  </div>
                  <div className="quicksheet-scroll">
                    {quicksheets.map((fiche) => (
                      <Link
                        key={fiche.key}
                        to={`/chapitre/${fiche.chapterId}`}
                        className="quicksheet card"
                        style={{ '--subject': fiche.subjectColor }}
                      >
                        <span className="quicksheet-subject">{fiche.subjectName || 'Fiche'}</span>
                        <h3>{fiche.title}</h3>
                        <p>{truncate(fiche.content, 150)}</p>
                        <span className="quicksheet-link">{fiche.chapterTitle} <ArrowRight size={14} /></span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              <section className="explorer-subjects">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow"><Layers size={14} /> Par matière</p>
                    <h2>Plonger dans un thème</h2>
                  </div>
                </div>
                <div className="explorer-subject-list">
                  {subjects.map((subject) => {
                    const counters = subjectCounters(subject.id, chapters, cards, now)
                    return (
                      <Link
                        key={subject.id}
                        to={`/matieres/${subject.id}`}
                        className="explorer-subject-row card"
                        style={{ '--subject': subject.color }}
                      >
                        <SubjectIcon icon={subject.icon} color={subject.color} size="md" />
                        <span>
                          <strong>{subject.name}</strong>
                          <small>{counters.chapters} chapitres · {counters.cards} cartes · {counters.progress} % prêt</small>
                        </span>
                        <ProgressBar value={counters.progress} color={subject.color} height={5} />
                        <ChevronRight size={17} />
                      </Link>
                    )
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {tab === 'cerveau' && (
        <div className="review-tab-content">
          <section className="brain-hero">
            <div className="brain-hero-score">
              <div className="score-ring" style={{ '--score': `${stats.masteryRate}%` }} aria-label={`${stats.masteryRate} pour cent de maîtrise`}>
                <div>
                  <strong>{stats.masteryRate}</strong>
                  <span>%</span>
                </div>
              </div>
              <span>maîtrise globale</span>
            </div>
            <div className="brain-hero-copy">
              <span className="pill pill-violet"><Brain size={13} /> Ton cerveau en chiffres</span>
              <h2>
                {stats.streak >= 3
                  ? `${stats.streak} jours de suite. La régularité paie.`
                  : stats.reviews > 0
                    ? 'Chaque rappel compte, même les petits.'
                    : 'Ta courbe commence aujourd’hui.'}
              </h2>
              <p>
                {stats.mastered
                  ? `${stats.mastered} cartes sur ${stats.totalCards} sont déjà maîtrisées. La mémoire aime les rendez-vous courts et répétés.`
                  : 'Fais ta première séance de flashcards : dès quelques rappels, cette page s’illumine.'}
              </p>
              <div className="brain-hero-actions">
                <Link to="/reviser/session" className="btn btn-primary btn-small">
                  <Play size={16} fill="currentColor" /> {dueCount ? `Réviser ${dueCount} dues` : 'Révision libre'}
                </Link>
                <Link to="/reviser/flashcards" className="text-link">Mon paquet <ArrowRight size={14} /></Link>
              </div>
            </div>
          </section>

          <div className="brain-stat-grid">
            <div className="brain-stat card">
              <span className="brain-stat-icon tone-orange"><Flame size={21} /></span>
              <strong>{stats.streak}</strong>
              <span>jours de série</span>
            </div>
            <div className="brain-stat card">
              <span className="brain-stat-icon tone-violet"><Layers size={21} /></span>
              <strong>{stats.reviews}</strong>
              <span>rappels actifs</span>
            </div>
            <div className="brain-stat card">
              <span className="brain-stat-icon tone-pink"><Target size={21} /></span>
              <strong>{stats.quizAccuracy}%</strong>
              <span>précision QCM</span>
            </div>
            <div className="brain-stat card">
              <span className="brain-stat-icon tone-green"><CheckCircle2 size={21} /></span>
              <strong>{stats.activeDays}</strong>
              <span>jours actifs</span>
            </div>
          </div>

          <section className="brain-graph card">
            <div className="brain-graph-head">
              <div>
                <p className="eyebrow"><TrendingUp size={14} /> 7 derniers jours</p>
                <h2>Ton rythme</h2>
              </div>
              <div className="brain-graph-total">
                <strong>{week.reduce((sum, day) => sum + day.count, 0)}</strong>
                <span>actions cette semaine</span>
              </div>
            </div>
            <div className="week-chart" role="img" aria-label="Nombre d’activités par jour sur les sept derniers jours">
              {week.map((day) => (
                <div key={day.key} className={`week-bar-col${day.isToday ? ' is-today' : ''}`} title={`${day.count} activité${day.count > 1 ? 's' : ''}`}>
                  <span className="week-bar-value">{day.count || ''}</span>
                  <div className="week-bar-track">
                    <span
                      className="week-bar-fill"
                      style={{ height: `${Math.max(4, (day.count / weekMax) * 100)}%` }}
                    />
                  </div>
                  <span className="week-bar-label">{day.label.toUpperCase()}</span>
                  <small>{day.shortDate}</small>
                </div>
              ))}
            </div>
            <div className="brain-goal">
              <div className="brain-goal-head">
                <span><Target size={15} /> Objectif quotidien</span>
                <strong>{Math.min(stats.todayCount, stats.goal)} / {stats.goal}</strong>
              </div>
              <ProgressBar value={stats.goalProgress} height={7} />
              <small>{stats.goalProgress >= 100 ? 'Objectif atteint. Repose-toi, la consolidation continue.' : `${Math.max(0, stats.goal - stats.todayCount)} actions pour valider la journée.`}</small>
            </div>
          </section>

          <section className="brain-subjects">
            <div className="section-heading">
              <div>
                <p className="eyebrow"><Layers size={14} /> Par matière</p>
                <h2>Où en est ta préparation&nbsp;?</h2>
              </div>
            </div>
            {subjects.length ? subjects.map((subject) => {
              const counters = subjectCounters(subject.id, chapters, cards, now)
              return (
                <Link
                  key={subject.id}
                  to={`/matieres/${subject.id}`}
                  className="brain-subject-row card"
                  style={{ '--subject': subject.color }}
                >
                  <SubjectIcon icon={subject.icon} color={subject.color} size="sm" />
                  <div className="brain-subject-body">
                    <div><strong>{subject.name}</strong><span>{counters.progress} %</span></div>
                    <ProgressBar value={counters.progress} color={subject.color} height={6} />
                    <small>{counters.lessons}/{counters.chapters} leçons · {counters.mastered}/{counters.cards} cartes maîtrisées</small>
                  </div>
                  <ArrowRight size={17} />
                </Link>
              )
            }) : (
              <EmptyState
                icon={Brain}
                title="Pas encore de données"
                text="Crée une matière et fais quelques rappels pour voir tes statistiques grandir."
                action={<Link to="/importer" className="btn btn-primary">Importer un cours</Link>}
              />
            )}
          </section>

          <section className="brain-insights">
            <div className="brain-insight card">
              <span className="brain-insight-icon"><Sparkles size={20} /></span>
              <div>
                <strong>Le conseil du jour</strong>
                <p>
                  {dueCount
                    ? `Concentre-toi sur les ${dueCount} cartes dues avant d’apprendre du neuf. Le rappel consolide, la nouveauté attend.`
                    : 'Ta journée est libre : choisis un chapitre et explique-le à voix haute. Le test Feynman révèle ce qui reste flou.'}
                </p>
              </div>
            </div>
            <div className="brain-insight card">
              <span className="brain-insight-icon tone-green"><Trophy size={20} /></span>
              <div>
                <strong>Ta réussite</strong>
                <p>
                  {stats.masteryRate >= 60
                    ? `${stats.masteryRate} % de tes cartes sont maîtrisées. Continue à espacer : c’est cette difficulté qui fixe les souvenirs.`
                    : `${stats.mastered} cartes maîtrisées sur ${stats.totalCards}. Chaque session rapproche un peu plus de la barre des 60 %.`}
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  )
}

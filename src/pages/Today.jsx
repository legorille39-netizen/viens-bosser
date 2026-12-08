import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Flame,
  GraduationCap,
  KeyRound,
  Layers,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  computeGlobalStats,
  firstName,
  formatLongDate,
  getGreeting,
  getUpcomingExams,
  initials,
} from '../lib/utils'
import CourseCard from '../components/CourseCard'
import EmptyState from '../components/EmptyState'
import ProgressBar from '../components/ProgressBar'

export default function Today() {
  const {
    settings,
    subjects,
    chapters,
    cards,
    activities,
    dueCount,
    now,
  } = useApp()

  const stats = computeGlobalStats({ cards, activities, chapters, settings })
  const upcoming = getUpcomingExams(subjects, 3)
  const sortedChapters = [...chapters]
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 5)
  const displayName = firstName(settings.name)
  const dueLabel = dueCount === 0
    ? 'Tout est à jour'
    : dueCount === 1
      ? '1 carte t’attend'
      : `${dueCount} cartes t’attendent`

  return (
    <div className="home-page">
      <header className="home-head">
        <div>
          <p className="home-greeting">
            {getGreeting()}{displayName ? `, ${displayName}` : ''} <span aria-hidden="true">✦</span>
          </p>
          <h1>Aujourd’hui</h1>
          <p className="home-date">{formatLongDate(now)}</p>
        </div>
        <Link to="/profil" className="avatar avatar-home" aria-label="Ouvrir mon profil">
          {initials(settings.name)}
        </Link>
      </header>

      <section className="today-hero" aria-labelledby="today-hero-title">
        <div className="hero-decoration hero-decoration-one" aria-hidden="true" />
        <div className="hero-decoration hero-decoration-two" aria-hidden="true" />
        <div className="today-hero-top">
          <span className="hero-pill"><Sparkles size={14} /> Révision du jour</span>
          <span className="hero-streak"><Flame size={16} /> {stats.streak} j</span>
        </div>
        <h2 id="today-hero-title">{dueLabel}</h2>
        <p className="today-hero-sub">
          {dueCount > 0
            ? 'Un rappel aujourd’hui vaut trois relectures demain. Ta séance est prête.'
            : chapters.length > 0
              ? 'Tu peux explorer une leçon, faire un QCM ou préparer ton prochain examen.'
              : 'Importe ton premier cours et laisse l’IA préparer ta révision.'}
        </p>

        <div className="today-goal">
          <div className="today-goal-top">
            <span><Target size={15} /> Objectif du jour</span>
            <strong>{Math.min(stats.todayCount, stats.goal)} / {stats.goal}</strong>
          </div>
          <ProgressBar value={stats.goalProgress} height={8} className="hero-progress" />
          <span className="today-goal-note">
            {stats.goalProgress >= 100 ? 'Objectif atteint, profite !' : `${stats.goal - Math.min(stats.todayCount, stats.goal)} petites actions pour le remplir`}
          </span>
        </div>

        <div className="today-hero-actions">
          <Link
            to={dueCount > 0 ? '/reviser/session' : chapters.length ? '/reviser' : '/importer'}
            className="btn btn-dark btn-lg"
          >
            {dueCount > 0 ? 'Commencer' : chapters.length ? 'Explorer' : 'Importer un PDF'}
            <ArrowRight size={19} />
          </Link>
          {chapters.length > 0 && (
            <Link to="/reviser?onglet=cerveau" className="hero-link">
              <TrendingUp size={16} /> {stats.masteryRate} % maîtrisé
            </Link>
          )}
        </div>
      </section>

      {!settings.apiKey && chapters.length === 0 && (
        <Link to="/profil?api=1" className="setup-banner">
          <span className="setup-icon"><KeyRound size={20} /></span>
          <span>
            <strong>Une clé Gemini gratuite pour activer l’IA</strong>
            <small>Colle ta clé dans ton profil. Cela prend deux minutes.</small>
          </span>
          <ArrowRight size={18} />
        </Link>
      )}

      {upcoming.length > 0 && (
        <section className="today-exams">
          <div className="section-heading">
            <div>
              <p className="eyebrow"><CalendarDays size={14} /> Prochains examens</p>
            </div>
            <Link to="/reviser/examen" className="text-link">Tout voir <ArrowRight size={14} /></Link>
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
                <span className="exam-mini-days">{exam.days === 0 ? 'J-0' : `J-${exam.days}`}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="today-courses">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><BookOpen size={14} /> Mes cours</p>
            <h2>Tes chapitres</h2>
          </div>
          <Link to="/matieres" className="text-link">Toutes les matières <ArrowRight size={14} /></Link>
        </div>

        {sortedChapters.length > 0 ? (
          <div className="course-list">
            {sortedChapters.map((chapter) => (
              <CourseCard key={chapter.id} chapter={chapter} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Layers}
            title="Ton espace est encore vide"
            text="Importe un PDF ou une photo de cours. En quelques instants, l’IA crée ton chapitre, tes cartes et tes QCM."
            action={(
              <div className="button-row">
                <Link to="/importer" className="btn btn-primary"><Plus size={18} /> Importer un cours</Link>
                <Link to="/matieres" className="btn btn-ghost">Créer une matière</Link>
              </div>
            )}
          />
        )}
      </section>

      {chapters.length > 0 && (
        <section className="today-quick">
          <Link to="/reviser/lecons" className="quick-tile">
            <span className="quick-icon violet"><BookOpen size={20} /></span>
            <span><strong>Leçons</strong><small>{stats.chaptersDone}/{stats.totalChapters} terminées</small></span>
            <ArrowRight size={17} />
          </Link>
          <Link to="/reviser/flashcards" className="quick-tile">
            <span className="quick-icon pink"><Layers size={20} /></span>
            <span><strong>Flashcards</strong><small>{stats.mastered} cartes maîtrisées</small></span>
            <ArrowRight size={17} />
          </Link>
        </section>
      )}
    </div>
  )
}

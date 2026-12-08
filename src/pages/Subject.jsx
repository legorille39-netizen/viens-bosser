import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  GraduationCap,
  Layers,
  MoreVertical,
  Network,
  Pencil,
  PencilRuler,
  Plus,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react'
import { useApp } from '../state/AppContext'
import {
  cardsForChapter,
  chapterProgress,
  countdownLabel,
  daysUntil,
  dueCards,
  plural,
  subjectCounters,
  withAlpha,
} from '../lib/utils'
import { SUBJECT_COLORS, SUBJECT_ICONS } from '../lib/constants'
import ApiSettingsModal from '../components/ApiSettingsModal'
import EmptyState from '../components/EmptyState'
import ExerciseItem from '../components/ExerciseItem'
import ExerciseModal from '../components/ExerciseModal'
import Modal from '../components/Modal'
import ProgressBar from '../components/ProgressBar'
import SubjectIcon from '../components/SubjectIcon'

function ChapterRow({ chapter, subject, onRename, onDelete }) {
  const { cards } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const chapterCards = cardsForChapter(cards, chapter.id)
  const due = dueCards(chapterCards).length
  const progress = chapterProgress(chapter, cards)
  const qcmCount = chapter.qcm?.length || 0

  return (
    <div className="chapter-row">
      <Link to={`/chapitre/${chapter.id}`} className="chapter-row-main">
        <SubjectIcon icon={subject.icon} color={subject.color} size="md" />
        <div className="chapter-row-body">
          <div className="chapter-row-title">
            <h3>{chapter.title}</h3>
            {due > 0 && <span className="pill pill-due">{due} due{due > 1 ? 's' : ''}</span>}
            {chapter.lessonDone && <span className="pill pill-green">Leçon lue</span>}
          </div>
          <p>
            {chapterCards.length} carte{chapterCards.length > 1 ? 's' : ''} · {qcmCount} QCM
            {chapter.estimatedMinutes ? ` · ${chapter.estimatedMinutes} min` : ''}
          </p>
          <div className="chapter-row-progress">
            <ProgressBar value={progress} color={subject.color} height={5} />
            <span>{progress} %</span>
          </div>
        </div>
        <ChevronRight size={19} className="chapter-row-arrow" />
      </Link>

      <div className="chapter-menu-wrap">
        <button
          type="button"
          className="icon-btn chapter-menu-btn"
          onClick={() => setMenuOpen((value) => !value)}
          aria-label={`Options pour ${chapter.title}`}
        >
          <MoreVertical size={19} />
        </button>
        {menuOpen && (
          <>
            <button
              type="button"
              className="popover-scrim"
              onClick={() => setMenuOpen(false)}
              aria-label="Fermer le menu"
            />
            <div className="popover chapter-popover" role="menu">
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false)
                  onRename(chapter)
                }}
              >
                <Pencil size={17} /> Renommer
              </button>
              <button
                type="button"
                role="menuitem"
                className="danger"
                onClick={() => {
                  setMenuOpen(false)
                  onDelete(chapter)
                }}
              >
                <Trash2 size={17} /> Supprimer
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Subject() {
  const { subjectId } = useParams()
  const navigate = useNavigate()
  const {
    subjects,
    chapters,
    cards,
    settings,
    now,
    createChapter,
    updateChapter,
    deleteChapter,
    deleteSubject,
    updateSubject,
    toast,
  } = useApp()

  const subject = subjects.find((item) => item.id === subjectId)
  const subjectChapters = useMemo(
    () => chapters
      .filter((chapter) => chapter.subjectId === subjectId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    [chapters, subjectId],
  )

  const [actionsOpen, setActionsOpen] = useState(false)
  const [newChapterOpen, setNewChapterOpen] = useState(false)
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [creatingChapter, setCreatingChapter] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [editForm, setEditForm] = useState({ name: '', color: '', icon: '', examDate: '' })
  const [savingSubject, setSavingSubject] = useState(false)
  const [renameTarget, setRenameTarget] = useState(null)
  const [renameTitle, setRenameTitle] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleteSubjectOpen, setDeleteSubjectOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [exerciseOpen, setExerciseOpen] = useState(false)
  const [apiOpen, setApiOpen] = useState(false)
  const [showAllExercises, setShowAllExercises] = useState(false)
  const [error, setError] = useState('')

  const allExercises = useMemo(() => subjectChapters.flatMap((chapter) => (
    (chapter.exercises || []).map((exercise) => ({
      ...exercise,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
    }))
  )), [subjectChapters])

  if (!subject) {
    return (
      <div className="page-not-found">
        <EmptyState
          icon={BookOpen}
          title="Matière introuvable"
          text="Cette matière a peut-être été supprimée."
          action={<Link to="/matieres" className="btn btn-primary">Retour aux matières</Link>}
        />
      </div>
    )
  }

  const counters = subjectCounters(subject.id, chapters, cards, now)
  const examDays = subject.examDate ? daysUntil(subject.examDate) : null
  const totalQcm = subjectChapters.reduce((sum, chapter) => sum + (chapter.qcm?.length || 0), 0)
  const predictionsCount = subject.examPredictions?.length || 0

  const openEdit = () => {
    setActionsOpen(false)
    setEditForm({
      name: subject.name,
      color: subject.color,
      icon: subject.icon,
      examDate: subject.examDate || '',
    })
    setError('')
    setEditOpen(true)
  }

  const saveSubject = async (event) => {
    event.preventDefault()
    if (!editForm.name.trim()) {
      setError('Le nom ne peut pas être vide.')
      return
    }
    setSavingSubject(true)
    setError('')
    try {
      await updateSubject(subject.id, {
        name: editForm.name.trim(),
        color: editForm.color,
        icon: editForm.icon,
        examDate: editForm.examDate || '',
      })
      toast('Matière mise à jour.', 'success')
      setEditOpen(false)
    } catch (err) {
      setError(err?.message || 'Impossible de modifier cette matière.')
    } finally {
      setSavingSubject(false)
    }
  }

  const createNewChapter = async (event) => {
    event.preventDefault()
    if (!newChapterTitle.trim()) {
      setError('Donne un titre à ton chapitre.')
      return
    }
    setCreatingChapter(true)
    setError('')
    try {
      const chapter = await createChapter(subject.id, newChapterTitle.trim())
      setNewChapterOpen(false)
      toast('Chapitre créé. Tu peux le compléter.', 'success')
      navigate(`/chapitre/${chapter.id}`)
    } catch (err) {
      setError(err?.message || 'Impossible de créer ce chapitre.')
    } finally {
      setCreatingChapter(false)
    }
  }

  const saveRename = async (event) => {
    event.preventDefault()
    if (!renameTitle.trim() || !renameTarget) return
    setBusy(true)
    try {
      await updateChapter(renameTarget.id, { title: renameTitle.trim() })
      toast('Chapitre renommé.', 'success')
      setRenameTarget(null)
    } catch (err) {
      toast(err?.message || 'Impossible de renommer ce chapitre.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const confirmDeleteChapter = async () => {
    if (!deleteTarget) return
    setBusy(true)
    try {
      await deleteChapter(deleteTarget.id)
      toast('Chapitre supprimé.', 'info')
      setDeleteTarget(null)
    } catch (err) {
      toast(err?.message || 'Impossible de supprimer ce chapitre.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const confirmDeleteSubject = async () => {
    setBusy(true)
    try {
      await deleteSubject(subject.id)
      toast('Matière supprimée.', 'info')
      navigate('/matieres')
    } catch (err) {
      toast(err?.message || 'Impossible de supprimer cette matière.', 'error')
      setBusy(false)
    }
  }

  const scrollToExercises = () => {
    document.getElementById('exercices')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="subject-page">
      <section
        className="subject-banner"
        style={{
          '--subject': subject.color,
          background: `radial-gradient(circle at 10% 0%, ${withAlpha(subject.color, 0.62)}, transparent 48%), linear-gradient(135deg, ${subject.color} 0%, #1a0d2d 55%, #0e0718 100%)`,
        }}
      >
        <div className="subject-banner-shade" aria-hidden="true" />
        <div className="subject-banner-nav">
          <button
            type="button"
            className="banner-icon-btn"
            onClick={() => navigate('/matieres')}
            aria-label="Retour aux matières"
          >
            <ArrowLeft size={21} />
          </button>
          <button
            type="button"
            className="banner-icon-btn"
            onClick={() => setActionsOpen(true)}
            aria-label="Options de la matière"
          >
            <MoreVertical size={21} />
          </button>
        </div>

        <div className="subject-banner-main">
          <div className="subject-banner-title">
            <SubjectIcon icon={subject.icon} color={subject.color} size="xl" className="subject-icon-banner" />
            <div>
              <p className="banner-eyebrow">Matière</p>
              <h1>{subject.name}</h1>
              <p className="banner-subline">
                {plural(counters.chapters, 'chapitre')} · {plural(totalQcm, 'QCM')} · {plural(counters.cards, 'carte')}
              </p>
            </div>
          </div>

          <div className="banner-stat-row">
            <div><strong>{counters.progress} %</strong><span>Préparation</span></div>
            <div><strong>{counters.due}</strong><span>À revoir</span></div>
            <div><strong>{counters.lessons}/{counters.chapters}</strong><span>Leçons</span></div>
          </div>

          <div className="banner-progress">
            <ProgressBar value={counters.progress} color="#ffffff" height={7} />
          </div>

          {subject.examDate && (
            <button
              type="button"
              className="banner-exam-pill"
              onClick={() => navigate(`/matieres/${subject.id}/examen`)}
            >
              <GraduationCap size={15} />
              {examDays >= 0 ? countdownLabel(subject.examDate) : 'Examen passé'}
              <span>{new Date(`${subject.examDate}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</span>
            </button>
          )}
        </div>
      </section>

      <section className="subject-actions-grid" aria-label="Actions de la matière">
        <button type="button" className="action-tile" onClick={() => { setNewChapterOpen(true); setNewChapterTitle(''); setError('') }}>
          <span className="action-icon" style={{ color: subject.color, background: withAlpha(subject.color, 0.14) }}><Plus size={21} /></span>
          <span>Nouveau chapitre</span>
        </button>
        <Link to={`/importer?subject=${subject.id}`} className="action-tile">
          <span className="action-icon action-violet"><Upload size={20} /></span>
          <span>Importer</span>
        </Link>
        <button type="button" className="action-tile" onClick={scrollToExercises}>
          <span className="action-icon action-pink"><PencilRuler size={20} /></span>
          <span>Exercices et TD</span>
        </button>
        <Link to={`/matieres/${subject.id}/examen`} className="action-tile action-tile-wide">
          <span className="action-icon action-yellow"><GraduationCap size={21} /></span>
          <span>Anticiper l’examen</span>
          {predictionsCount > 0 && <span className="action-count">{predictionsCount}</span>}
        </Link>
        <Link to={`/matieres/${subject.id}/flashcards`} className="action-tile">
          <span className="action-icon action-green"><Layers size={20} /></span>
          <span>Flashcards</span>
          {counters.due > 0 && <span className="action-count count-pink">{counters.due}</span>}
        </Link>
        <Link to={`/matieres/${subject.id}/mindmap`} className="action-tile">
          <span className="action-icon action-blue"><Network size={20} /></span>
          <span>Mindmap <em className="new-badge">NEW</em></span>
        </Link>
      </section>

      {(examDays !== null || predictionsCount > 0) && (
        <Link to={`/matieres/${subject.id}/examen`} className="exam-teaser card">
          <span className="exam-teaser-icon"><Sparkles size={22} /></span>
          <div>
            <strong>{predictionsCount > 0 ? `${predictionsCount} questions d’examen anticipées` : 'Anticipe ton examen'}</strong>
            <p>
              {subject.examDate
                ? `Date prévue : ${new Date(`${subject.examDate}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })} · ${countdownLabel(subject.examDate)}.`
                : 'Ajoute une date et laisse Gemini prédire les questions probables.'}
            </p>
          </div>
          <ChevronRight size={19} />
        </Link>
      )}

      <section className="subject-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><BookOpen size={14} /> Ton parcours</p>
            <h2>Chapitres <span className="title-count">{subjectChapters.length}</span></h2>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => { setNewChapterOpen(true); setNewChapterTitle(''); setError('') }}>
            <Plus size={16} /> Ajouter
          </button>
        </div>

        {subjectChapters.length > 0 ? (
          <div className="chapter-list">
            {subjectChapters.map((chapter) => (
              <ChapterRow
                key={chapter.id}
                chapter={chapter}
                subject={subject}
                onRename={(target) => {
                  setRenameTarget(target)
                  setRenameTitle(target.title)
                }}
                onDelete={(target) => setDeleteTarget(target)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Upload}
            title="Aucun chapitre pour l’instant"
            text="Importe un cours pour que l’IA crée leçon, flashcards, QCM, mindmap et podcast. Ou démarre un chapitre vide."
            action={(
              <div className="button-row">
                <Link to={`/importer?subject=${subject.id}`} className="btn btn-primary"><Upload size={18} /> Importer un PDF</Link>
                <button type="button" className="btn btn-ghost" onClick={() => setNewChapterOpen(true)}>Créer à la main</button>
              </div>
            )}
          />
        )}
      </section>

      <section className="subject-section" id="exercices">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><PencilRuler size={14} /> Entraînement</p>
            <h2>Exercices et TD</h2>
          </div>
          <button type="button" className="btn btn-ghost btn-small" onClick={() => { setExerciseOpen(true); setError('') }}>
            <Plus size={16} /> Ajouter des exercices
          </button>
        </div>

        {allExercises.length > 0 ? (
          <>
            <div className="exercise-list">
              {(showAllExercises ? allExercises : allExercises.slice(0, 4)).map((exercise, index) => (
                <ExerciseItem
                  key={`${exercise.chapterId}-${exercise.id || index}`}
                  exercise={exercise}
                  index={index}
                  chapterTitle={exercise.chapterTitle}
                />
              ))}
            </div>
            {allExercises.length > 4 && (
              <button type="button" className="btn btn-ghost btn-block btn-small" onClick={() => setShowAllExercises((value) => !value)}>
                {showAllExercises ? 'Réduire' : `Voir les ${allExercises.length - 4} autres exercices`}
              </button>
            )}
          </>
        ) : (
          <div className="exercise-empty card">
            <span><PencilRuler size={24} /></span>
            <div>
              <h3>Pas encore d’exercices</h3>
              <p>Ajoute des TD générés par Gemini ou saisis ton propre exercice.</p>
            </div>
            <button type="button" className="btn btn-soft btn-small" onClick={() => setExerciseOpen(true)}>
              <Plus size={16} /> Ajouter
            </button>
          </div>
        )}
      </section>

      <section className="subject-section">
        <Link to={`/reviser/examen`} className="subject-resource-card card">
          <span className="resource-icon action-yellow"><GraduationCap size={21} /></span>
          <div>
            <strong>Préparer le jour J</strong>
            <p>Prédictions, corrigés et date d’examen dans ton agenda.</p>
          </div>
          <ChevronRight size={19} />
        </Link>
        {subjectChapters[0] && (
          <Link to={`/chapitre/${subjectChapters[0].id}`} className="subject-resource-card card">
            <span className="resource-icon action-violet"><CircleHelp size={20} /></span>
            <div>
              <strong>Réviser ce chapitre</strong>
              <p>Leçon, flashcards et QCM au même endroit.</p>
            </div>
            <ChevronRight size={19} />
          </Link>
        )}
      </section>

      <Modal
        open={actionsOpen}
        onClose={() => setActionsOpen(false)}
        title={subject.name}
        subtitle="Que veux-tu faire ?"
      >
        <div className="settings-list">
          <button type="button" className="settings-row" onClick={openEdit}>
            <span className="settings-icon"><Pencil size={19} /></span>
            <span><strong>Modifier la matière</strong><small>Nom, couleur, icône et date d’examen</small></span>
            <ChevronRight size={18} />
          </button>
          <Link to={`/importer?subject=${subject.id}`} className="settings-row">
            <span className="settings-icon icon-pink"><Upload size={19} /></span>
            <span><strong>Importer un nouveau cours</strong><small>PDF ou photo</small></span>
            <ChevronRight size={18} />
          </Link>
          <button type="button" className="settings-row danger" onClick={() => { setActionsOpen(false); setDeleteSubjectOpen(true) }}>
            <span className="settings-icon icon-red"><Trash2 size={19} /></span>
            <span><strong>Supprimer la matière</strong><small>Chapitres et cartes compris</small></span>
            <ChevronRight size={18} />
          </button>
        </div>
      </Modal>

      <Modal
        open={newChapterOpen}
        onClose={() => setNewChapterOpen(false)}
        title="Nouveau chapitre"
        subtitle="Crée une base vide, puis remplis-la à ton rythme."
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setNewChapterOpen(false)}>Annuler</button>
            <button type="submit" form="new-chapter-form" className="btn btn-primary" disabled={creatingChapter}>
              <Plus size={18} /> Créer le chapitre
            </button>
          </>
        )}
      >
        <form id="new-chapter-form" onSubmit={createNewChapter} className="form-stack">
          <label className="field">
            <span>Titre du chapitre</span>
            <input
              value={newChapterTitle}
              onChange={(event) => setNewChapterTitle(event.target.value)}
              placeholder="Ex. La mémoire et l’apprentissage"
              maxLength={100}
            />
          </label>
          <div className="info-banner">
            <Sparkles size={18} />
            <p>Tu pourras compléter ce chapitre en collant un texte ou en l’important depuis un PDF.</p>
          </div>
          {error && <div className="inline-alert inline-alert-error">{error}</div>}
        </form>
      </Modal>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Modifier la matière"
        subtitle="Un petit ajustement d’ambiance ?"
        size="lg"
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setEditOpen(false)}>Annuler</button>
            <button type="submit" form="edit-subject-form" className="btn btn-primary" disabled={savingSubject}>
              Enregistrer
            </button>
          </>
        )}
      >
        <form id="edit-subject-form" onSubmit={saveSubject} className="form-stack">
          <div className="subject-preview">
            <SubjectIcon icon={editForm.icon} color={editForm.color} size="xl" />
            <div><span>Matière</span><strong>{editForm.name || 'Sans titre'}</strong></div>
          </div>
          <label className="field">
            <span>Nom</span>
            <input value={editForm.name} onChange={(event) => setEditForm({ ...editForm, name: event.target.value })} />
          </label>
          <label className="field">
            <span>Date d’examen <em>(facultatif)</em></span>
            <input
              type="date"
              value={editForm.examDate}
              onChange={(event) => setEditForm({ ...editForm, examDate: event.target.value })}
            />
            <small className="field-hint">Elle apparaîtra dans ton agenda et sur la page d’accueil.</small>
          </label>
          <div className="field">
            <span>Couleur</span>
            <div className="color-swatches">
              {SUBJECT_COLORS.map((item) => (
                <button key={item.value} type="button" className={`color-swatch${editForm.color === item.value ? ' is-active' : ''}`} style={{ background: item.value }} onClick={() => setEditForm({ ...editForm, color: item.value })} aria-label={item.name} />
              ))}
            </div>
          </div>
          <div className="field">
            <span>Icône</span>
            <div className="icon-picker">
              {SUBJECT_ICONS.map((iconName) => (
                <button key={iconName} type="button" className={`icon-pick${editForm.icon === iconName ? ' is-active' : ''}`} onClick={() => setEditForm({ ...editForm, icon: iconName })} aria-label={`Icône ${iconName}`}>
                  <SubjectIcon icon={iconName} color={editForm.color} size="sm" />
                </button>
              ))}
            </div>
          </div>
          {error && <div className="inline-alert inline-alert-error">{error}</div>}
        </form>
      </Modal>

      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Renommer le chapitre"
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setRenameTarget(null)}>Annuler</button>
            <button type="submit" form="rename-chapter-form" className="btn btn-primary" disabled={busy || !renameTitle.trim()}>
              Enregistrer
            </button>
          </>
        )}
      >
        <form id="rename-chapter-form" onSubmit={saveRename} className="form-stack">
          <label className="field">
            <span>Nouveau titre</span>
            <input value={renameTitle} onChange={(event) => setRenameTitle(event.target.value)} autoFocus maxLength={100} />
          </label>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Supprimer ce chapitre ?"
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Annuler</button>
            <button type="button" className="btn btn-danger" onClick={confirmDeleteChapter} disabled={busy}>
              <Trash2 size={17} /> Supprimer
            </button>
          </>
        )}
      >
        <p className="modal-paragraph">
          Le chapitre <strong>« {deleteTarget?.title} »</strong>, sa leçon, ses QCM, sa carte mentale
          et ses {deleteTarget ? cardsForChapter(cards, deleteTarget.id).length : 0} flashcards seront supprimés définitivement.
        </p>
        <div className="inline-alert inline-alert-warning">Cette action est irréversible.</div>
      </Modal>

      <Modal
        open={deleteSubjectOpen}
        onClose={() => setDeleteSubjectOpen(false)}
        title="Supprimer la matière ?"
        footer={(
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setDeleteSubjectOpen(false)}>Annuler</button>
            <button type="button" className="btn btn-danger" onClick={confirmDeleteSubject} disabled={busy}>
              <Trash2 size={17} /> Tout supprimer
            </button>
          </>
        )}
      >
        <p className="modal-paragraph">
          <strong>« {subject.name} »</strong> contient {plural(counters.chapters, 'chapitre')} et {plural(counters.cards, 'carte')}.
          Cette action supprime tout le contenu associé et ne peut pas être annulée.
        </p>
        <div className="inline-alert inline-alert-warning">Pense à exporter une sauvegarde si tu hésites.</div>
      </Modal>

      <ExerciseModal
        open={exerciseOpen}
        onClose={() => setExerciseOpen(false)}
        subject={subject}
        chapters={subjectChapters}
        onConfigureApi={() => setApiOpen(true)}
      />

      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />

      <div className="subject-footnote">
        <CalendarDays size={15} />
        <span>{settings.name ? `${settings.name}, ta préparation avance.` : 'Chaque petit pas compte.'} {counters.progress} % de cette matière est prêt.</span>
      </div>
    </div>
  )
}

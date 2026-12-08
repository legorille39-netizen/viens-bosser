import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  FileText,
  Headphones,
  Image as ImageIcon,
  KeyRound,
  Layers,
  Lightbulb,
  ListChecks,
  Loader2,
  Network,
  Plus,
  RefreshCw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import PageHeader from '../components/PageHeader'
import ProgressBar from '../components/ProgressBar'
import ApiSettingsModal from '../components/ApiSettingsModal'
import { useApp } from '../state/AppContext'
import { FILE_ACCEPT, prepareDocument } from '../lib/files'
import { generateChapterFromFile } from '../lib/gemini'
import { formatFileSize, plural } from '../lib/utils'

const STAGES = [
  'Lecture du document',
  'Analyse par Gemini',
  'Création des leçons et cartes',
  'Finalisation du chapitre',
]

const TIPS = [
  'Un PDF net avec du texte sélectionnable donne les meilleurs résultats.',
  'Pour une photo, évite les ombres et cadre toute la page.',
  'Gemini lit aussi les schémas et les tableaux importants.',
  'Tu pourras renommer ou compléter le chapitre après l’import.',
  'Le podcast est écrit dans un français naturel pour être écouté.',
]

export default function Import() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const {
    subjects,
    settings,
    createSubject,
    importGeneratedChapter,
    seedDemo,
    toast,
  } = useApp()

  const initialSubject = useMemo(() => {
    const fromQuery = searchParams.get('subject')
    if (fromQuery && subjects.some((subject) => subject.id === fromQuery)) return fromQuery
    return subjects[0]?.id || 'new'
  }, [searchParams, subjects])

  const [subjectId, setSubjectId] = useState(initialSubject)
  const [newSubjectName, setNewSubjectName] = useState('')
  const [file, setFile] = useState(null)
  const [prepared, setPrepared] = useState(null)
  const [preparing, setPreparing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [status, setStatus] = useState('form')
  const [progress, setProgress] = useState(0)
  const [stage, setStage] = useState(0)
  const [tipIndex, setTipIndex] = useState(0)
  const [error, setError] = useState('')
  const [errorDetail, setErrorDetail] = useState('')
  const [result, setResult] = useState(null)
  const [apiOpen, setApiOpen] = useState(false)

  const pdfInputRef = useRef(null)
  const cameraInputRef = useRef(null)
  const galleryInputRef = useRef(null)
  const timerRef = useRef(null)
  const tipTimerRef = useRef(null)

  const selectedSubject = subjects.find((subject) => subject.id === subjectId)
  const needsNewSubject = !selectedSubject
  const canUseDemo = subjects.length === 0

  useEffect(() => {
    if (!subjects.some((subject) => subject.id === subjectId) && subjects.length > 0 && subjectId !== 'new') {
      setSubjectId(subjects[0].id)
    }
  }, [subjects, subjectId])

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    if (tipTimerRef.current) window.clearInterval(tipTimerRef.current)
  }, [])

  const clearFile = () => {
    setFile(null)
    setPrepared(null)
    setPreparing(false)
  }

  const handleFile = async (nextFile) => {
    if (!nextFile) return
    setError('')
    setErrorDetail('')
    setFile(nextFile)
    setPrepared(null)
    setPreparing(true)
    try {
      const document = await prepareDocument(nextFile)
      setPrepared(document)
    } catch (err) {
      setFile(null)
      setError(err?.message || 'Impossible de lire ce fichier.')
    } finally {
      setPreparing(false)
    }
  }

  const onDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    const dropped = event.dataTransfer.files?.[0]
    if (dropped) handleFile(dropped)
  }

  const simulateProgress = () => {
    if (timerRef.current) window.clearInterval(timerRef.current)
    timerRef.current = window.setInterval(() => {
      setProgress((value) => {
        if (value >= 86) return value
        const step = value < 30 ? 3 : value < 65 ? 1.8 : 0.8
        return Math.min(86, Math.round((value + step) * 10) / 10)
      })
    }, 700)
    if (tipTimerRef.current) window.clearInterval(tipTimerRef.current)
    tipTimerRef.current = window.setInterval(() => {
      setTipIndex((value) => (value + 1) % TIPS.length)
    }, 4200)
  }

  const startImport = async () => {
    setError('')
    setErrorDetail('')
    if (!prepared) {
      setError('Choisis d’abord un PDF ou une photo.')
      return
    }
    if (!settings.apiKey) {
      setError('Ajoute ta clé API Gemini gratuite pour lancer l’analyse.')
      setApiOpen(true)
      return
    }
    if (needsNewSubject && !newSubjectName.trim()) {
      setError('Donne un nom à ta nouvelle matière.')
      return
    }

    setStatus('processing')
    setProgress(5)
    setStage(0)
    setTipIndex(0)
    simulateProgress()

    try {
      let activeSubjectId = selectedSubject?.id
      if (!activeSubjectId) {
        const created = await createSubject({
          name: newSubjectName.trim(),
          color: '#8b5cf6',
          icon: 'BookOpen',
        })
        activeSubjectId = created.id
        setSubjectId(created.id)
      }

      setStage(1)
      setProgress((value) => Math.max(value, 12))
      const generated = await generateChapterFromFile({
        apiKey: settings.apiKey,
        model: settings.model,
        document: prepared,
      })

      if (timerRef.current) window.clearInterval(timerRef.current)
      setStage(2)
      setProgress(92)
      await new Promise((resolve) => setTimeout(resolve, 250))

      const imported = await importGeneratedChapter(activeSubjectId, generated.chapter, {
        sourceType: prepared.kind,
        sourceName: file?.name || '',
      })

      setStage(3)
      setProgress(100)
      setResult({
        chapter: imported.chapter,
        cards: imported.cards,
        generator: generated.chapter,
      })
      setStatus('success')
      window.setTimeout(() => {
        document.querySelector('.import-success')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 80)
      toast('Ton chapitre est prêt !', 'success')
    } catch (err) {
      console.error(err)
      if (timerRef.current) window.clearInterval(timerRef.current)
      if (tipTimerRef.current) window.clearInterval(tipTimerRef.current)
      setError(err?.message || 'L’importation a échoué. Réessaie.')
      setErrorDetail(err?.detail || '')
      setStatus('error')
      if (err?.code === 'NO_KEY' || err?.code === 'NO_MODEL') setApiOpen(true)
    }
  }

  const resetForRetry = () => {
    setStatus('form')
    setError('')
    setErrorDetail('')
    setProgress(0)
    setStage(0)
  }

  const importDemo = async () => {
    try {
      await seedDemo()
      toast('Un exemple complet a été ajouté.', 'success')
      navigate('/')
    } catch (err) {
      toast(err?.message || 'Impossible de charger l’exemple.', 'error')
    }
  }

  return (
    <div className="import-page">
      <PageHeader
        title="Importer un cours"
        subtitle="Un PDF ou une photo, et l’IA prépare tout."
        back
        backTo="/matieres"
      />

      {status === 'success' && result ? (
        <section className="import-success card">
          <div className="success-burst">
            <CheckCircle2 size={42} />
          </div>
          <span className="pill pill-green"><Sparkles size={14} /> Chapitre prêt</span>
          <h2>{result.chapter.title}</h2>
          <p>{result.chapter.summary}</p>
          <div className="import-result-grid">
            <div><strong>{result.chapter.lesson.length}</strong><span>étapes de leçon</span></div>
            <div><strong>{result.cards.length}</strong><span>flashcards</span></div>
            <div><strong>{result.chapter.qcm.length}</strong><span>QCM</span></div>
            <div><strong>{result.chapter.mindmap?.branches?.length || 0}</strong><span>branches de mindmap</span></div>
            <div><strong>{result.chapter.exercises?.length || 0}</strong><span>exercices</span></div>
            <div><strong>{result.chapter.podcast?.estimatedMinutes || 0} min</strong><span>de podcast</span></div>
          </div>
          <div className="button-row">
            <Link to={`/chapitre/${result.chapter.id}`} className="btn btn-primary btn-lg">
              Ouvrir le chapitre <ArrowRight size={19} />
            </Link>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setResult(null)
                setStatus('form')
                setFile(null)
                setPrepared(null)
                setProgress(0)
                setStage(0)
              }}
            >
              <Plus size={18} /> Importer un autre cours
            </button>
          </div>
          <Link to={`/matieres/${result.chapter.subjectId}`} className="text-link">
            Voir la matière complète
          </Link>
        </section>
      ) : status === 'processing' ? (
        <section className="import-processing card" aria-live="polite">
          <div className="processing-orb">
            <Sparkles size={30} />
            <span className="processing-ring" />
          </div>
          <span className="pill pill-violet"><Loader2 size={13} className="spin" /> L’IA travaille</span>
          <h2>Je prépare ton chapitre…</h2>
          <p className="processing-subtitle">
            Cela prend souvent 30 à 90 secondes. Ne ferme pas cet onglet.
          </p>
          <div className="processing-percent">
            <strong>{Math.round(progress)} %</strong>
          </div>
          <ProgressBar value={progress} height={10} />
          <div className="import-stages">
            {STAGES.map((label, index) => {
              const isDone = index < stage || progress >= 100
              const isCurrent = index === stage
              return (
                <div key={label} className={`import-stage${isDone ? ' is-done' : ''}${isCurrent ? ' is-current' : ''}`}>
                  <span className="stage-marker">
                    {isDone ? <Check size={14} /> : isCurrent ? <Loader2 size={14} className="spin" /> : index + 1}
                  </span>
                  <span>{label}</span>
                </div>
              )
            })}
          </div>
          <div className="import-tip">
            <Lightbulb size={17} />
            <span>{TIPS[tipIndex]}</span>
          </div>
        </section>
      ) : status === 'error' ? (
        <section className="import-error card">
          <div className="error-burst"><AlertCircle size={34} /></div>
          <h2>L’import n’a pas abouti</h2>
          <p>{error}</p>
          {errorDetail && (
            <details className="error-details">
              <summary>Détail technique</summary>
              <p>{errorDetail}</p>
            </details>
          )}
          <div className="button-row">
            <button type="button" className="btn btn-primary" onClick={resetForRetry}>
              <RefreshCw size={18} /> Réessayer
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setApiOpen(true)}>
              <KeyRound size={18} /> Vérifier la clé API
            </button>
          </div>
          <p className="modal-fineprint">
            Si le quota gratuit de Gemini est atteint, attends une minute ou reviens demain.
            Ton fichier reste sélectionné pour une nouvelle tentative.
          </p>
        </section>
      ) : (
        <>
          <div className={`api-status-banner${settings.apiKey ? ' is-ready' : ''}`}>
            <span className="api-status-icon">
              {settings.apiKey ? <CheckCircle2 size={20} /> : <KeyRound size={20} />}
            </span>
            <div>
              <strong>{settings.apiKey ? 'Gemini est prêt' : 'Clé API Gemini requise'}</strong>
              <small>
                {settings.apiKey
                  ? `Modèle : ${settings.model} · connexion gratuite`
                  : 'Une clé gratuite Google AI Studio suffit. Elle reste sur ton téléphone.'}
              </small>
            </div>
            <button type="button" className="btn btn-soft btn-small" onClick={() => setApiOpen(true)}>
              {settings.apiKey ? 'Modifier' : 'Configurer'}
            </button>
          </div>

          <section className="import-block card">
            <div className="import-block-head">
              <span className="step-number">1</span>
              <div><h2>Choisis la matière</h2><p>Où ranger ce nouveau chapitre ?</p></div>
            </div>
            <label className="field">
              <span>Matière</span>
              <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
                {subjects.map((subject) => (
                  <option key={subject.id} value={subject.id}>{subject.name}</option>
                ))}
                <option value="new">＋ Nouvelle matière…</option>
              </select>
            </label>
            {needsNewSubject && (
              <label className="field new-subject-field">
                <span>Nom de la nouvelle matière</span>
                <input
                  value={newSubjectName}
                  onChange={(event) => setNewSubjectName(event.target.value)}
                  placeholder="Ex. Droit constitutionnel"
                  maxLength={60}
                />
                <small className="field-hint">Tu pourras changer sa couleur et son icône plus tard.</small>
              </label>
            )}
          </section>

          <section className="import-block card">
            <div className="import-block-head">
              <span className="step-number">2</span>
              <div><h2>Dépose ton cours</h2><p>PDF, photo ou capture d’écran.</p></div>
            </div>

            <div
              className={`file-drop${dragging ? ' is-dragging' : ''}${file ? ' has-file' : ''}`}
              onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {!file ? (
                <>
                  <div className="file-drop-icon"><Upload size={28} /></div>
                  <h3>Glisse ton fichier ici</h3>
                  <p>ou choisis une option ci-dessous</p>
                  <div className="file-source-grid">
                    <button type="button" className="file-source-btn" onClick={() => pdfInputRef.current?.click()}>
                      <span className="source-icon source-pdf"><FileText size={22} /></span>
                      <strong>PDF</strong>
                      <small>Texte ou scan</small>
                    </button>
                    <button type="button" className="file-source-btn" onClick={() => cameraInputRef.current?.click()}>
                      <span className="source-icon source-camera"><Camera size={22} /></span>
                      <strong>Photo</strong>
                      <small>Prendre une photo</small>
                    </button>
                    <button type="button" className="file-source-btn" onClick={() => galleryInputRef.current?.click()}>
                      <span className="source-icon source-gallery"><ImageIcon size={22} /></span>
                      <strong>Galerie</strong>
                      <small>Image existante</small>
                    </button>
                  </div>
                  <span className="file-limit">PDF jusqu’à 15 Mo · photo compressée automatiquement</span>
                </>
              ) : (
                <div className="selected-file">
                  {preparing ? (
                    <div className="selected-file-preview preparing">
                      <Loader2 size={24} className="spin" />
                    </div>
                  ) : prepared?.preview ? (
                    <img src={prepared.preview} alt="Aperçu de la photo" className="selected-file-preview" />
                  ) : (
                    <div className="selected-file-preview pdf-preview"><FileText size={30} /></div>
                  )}
                  <div className="selected-file-info">
                    <strong>{file.name}</strong>
                    <span>
                      {preparing
                        ? 'Préparation du fichier…'
                        : `${prepared?.mimeType === 'application/pdf' ? 'PDF' : 'Photo'} · ${formatFileSize(prepared?.size || file.size)}`}
                    </span>
                    {prepared && !preparing && <small><CheckCircle2 size={13} /> Prêt à analyser</small>}
                  </div>
                  <button type="button" className="icon-btn" onClick={clearFile} aria-label="Retirer le fichier">
                    <X size={19} />
                  </button>
                </div>
              )}
            </div>

            <input
              ref={pdfInputRef}
              type="file"
              accept="application/pdf"
              hidden
              onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = '' }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = '' }}
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept={FILE_ACCEPT}
              hidden
              onChange={(event) => { handleFile(event.target.files?.[0]); event.target.value = '' }}
            />
          </section>

          <section className="import-block import-features-card">
            <div className="import-features-head">
              <Sparkles size={21} />
              <div><h2>Ce que l’IA va créer</h2><p>Un seul chapitre, tous tes supports.</p></div>
            </div>
            <div className="import-feature-chips">
              <span><BookOpen size={15} /> Leçon en étapes</span>
              <span><Layers size={15} /> Flashcards</span>
              <span><ListChecks size={15} /> QCM corrigés</span>
              <span><Network size={15} /> Mindmap</span>
              <span><Headphones size={15} /> Podcast</span>
              <span><Lightbulb size={15} /> Fiches & TD</span>
            </div>
          </section>

          {error && (
            <div className="inline-alert inline-alert-error" role="alert">
              <AlertCircle size={18} /><span>{error}</span>
            </div>
          )}

          <button
            type="button"
            className="btn btn-primary btn-block btn-xl import-submit"
            onClick={startImport}
            disabled={preparing || !prepared}
          >
            {preparing ? <Loader2 size={20} className="spin" /> : <Sparkles size={20} />}
            {preparing ? 'Préparation du fichier…' : 'Créer mon chapitre avec Gemini'}
            {!preparing && <ArrowRight size={20} />}
          </button>
          <p className="import-footnote">
            Aucun envoi vers un serveur Viens bosser : le fichier part directement chez Google Gemini,
            avec ta propre clé gratuite.
          </p>

          {canUseDemo && (
            <button type="button" className="demo-shortcut" onClick={importDemo}>
              <Sparkles size={17} />
              <span><strong>Pas encore de clé ?</strong> Découvre l’app avec un chapitre d’exemple.</span>
              <ArrowRight size={17} />
            </button>
          )}
        </>
      )}

      <ApiSettingsModal open={apiOpen} onClose={() => setApiOpen(false)} onSaved={() => setApiOpen(false)} />
    </div>
  )
}

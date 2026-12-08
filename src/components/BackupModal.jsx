import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Database,
  Download,
  FileJson,
  Loader2,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react'
import Modal from './Modal'
import { useApp } from '../state/AppContext'
import { getApproximateStorage } from '../lib/db'
import {
  downloadJsonFile,
  formatFileSize,
  parseBackup,
  readFileAsText,
} from '../lib/utils'

export default function BackupModal({ open, onClose }) {
  const {
    settings,
    subjects,
    chapters,
    cards,
    activities,
    exportBackup,
    importBackup,
    resetAll,
    toast,
  } = useApp()
  const [includeKey, setIncludeKey] = useState(false)
  const [pending, setPending] = useState(null)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [storage, setStorage] = useState(null)
  const [resetArmed, setResetArmed] = useState(false)
  const [resetting, setResetting] = useState(false)
  const fileInputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setPending(null)
    setError('')
    setResetArmed(false)
    getApproximateStorage().then(setStorage)
  }, [open])

  const doExport = () => {
    const backup = exportBackup(includeKey)
    const stamp = new Date().toISOString().slice(0, 10)
    downloadJsonFile(backup, `viens-bosser-sauvegarde-${stamp}.json`)
    toast('Sauvegarde JSON téléchargée.', 'success')
  }

  const onFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setError('')
    setPending(null)
    try {
      const text = await readFileAsText(file)
      const parsed = parseBackup(text)
      setPending(parsed)
    } catch (err) {
      setError(err?.message || 'Ce fichier n’est pas une sauvegarde valide.')
    }
  }

  const confirmImport = async () => {
    if (!pending) return
    setImporting(true)
    setError('')
    try {
      await importBackup(pending)
      toast('Sauvegarde restaurée avec succès.', 'success')
      setPending(null)
      onClose?.()
    } catch (err) {
      setError(err?.message || 'La restauration a échoué.')
    } finally {
      setImporting(false)
    }
  }

  const doReset = async () => {
    setResetting(true)
    try {
      await resetAll()
      toast('Toutes les données locales ont été effacées.', 'info')
      onClose?.()
    } catch (err) {
      setError(err?.message || 'Impossible d’effacer les données.')
    } finally {
      setResetting(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Sauvegarde"
      subtitle="Tes données restent sur ton téléphone. Exporte-les pour les garder."
      size="lg"
      footer={<button type="button" className="btn btn-ghost btn-block" onClick={onClose}>Fermer</button>}
    >
      <div className="backup-summary">
        <div><strong>{subjects.length}</strong><span>matières</span></div>
        <div><strong>{chapters.length}</strong><span>chapitres</span></div>
        <div><strong>{cards.length}</strong><span>cartes</span></div>
        <div><strong>{activities.length}</strong><span>activités</span></div>
      </div>

      <section className="settings-section">
        <div className="settings-section-head">
          <span className="settings-icon"><Download size={20} /></span>
          <div><h3>Exporter</h3><p>Un fichier JSON lisible, à garder ou transférer.</p></div>
        </div>
        <label className="toggle-row">
          <span>
            <strong>Inclure ma clé API</strong>
            <small>Déconseillé si tu partages le fichier.</small>
          </span>
          <input
            type="checkbox"
            className="switch"
            checked={includeKey}
            onChange={(event) => setIncludeKey(event.target.checked)}
          />
        </label>
        <button type="button" className="btn btn-primary btn-block" onClick={doExport}>
          <FileJson size={18} /> Télécharger la sauvegarde
        </button>
      </section>

      <section className="settings-section">
        <div className="settings-section-head">
          <span className="settings-icon icon-pink"><Upload size={20} /></span>
          <div><h3>Importer</h3><p>Restaure une sauvegarde Viens bosser.</p></div>
        </div>
        <button type="button" className="file-select-btn" onClick={() => fileInputRef.current?.click()}>
          <Upload size={20} />
          <span>Choisir un fichier .json</span>
          <small>La clé API actuelle est conservée si la sauvegarde n’en contient pas.</small>
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={onFile}
          hidden
        />
        {pending && (
          <div className="import-preview">
            <div className="import-preview-head">
              <Database size={18} />
              <strong>Sauvegarde prête à restaurer</strong>
            </div>
            <p>
              {pending.meta?.counts?.subjects || pending.subjects.length} matières ·{' '}
              {pending.meta?.counts?.chapters || pending.chapters.length} chapitres ·{' '}
              {pending.meta?.counts?.cards || pending.cards.length} cartes
              {pending.meta?.exportedAt ? ` · exportée le ${new Date(pending.meta.exportedAt).toLocaleDateString('fr-FR')}` : ''}
            </p>
            <p className="warning-text"><AlertTriangle size={15} /> Cela remplacera toutes tes données actuelles.</p>
            <button type="button" className="btn btn-primary btn-block" onClick={confirmImport} disabled={importing}>
              {importing ? <Loader2 size={18} className="spin" /> : <Database size={18} />}
              {importing ? 'Restauration…' : 'Restaurer cette sauvegarde'}
            </button>
          </div>
        )}
      </section>

      {storage && (
        <p className="storage-line">
          <Database size={15} /> Espace utilisé : {formatFileSize(storage.usage)}
          {storage.quota ? ` sur ${formatFileSize(storage.quota)} disponibles` : ''}.
        </p>
      )}

      <div className="security-note">
        <ShieldCheck size={17} />
        <p>Aucun compte, aucun serveur : les données sont dans IndexedDB. Une sauvegarde est ta seule copie de secours.</p>
      </div>

      {error && (
        <div className="inline-alert inline-alert-error" role="alert">
          <AlertTriangle size={18} /><span>{error}</span>
        </div>
      )}

      <section className="settings-section danger-zone">
        <div className="settings-section-head">
          <span className="settings-icon icon-red"><Trash2 size={20} /></span>
          <div><h3>Effacer mes données</h3><p>Supprime définitivement matières, chapitres, cartes et clé.</p></div>
        </div>
        {!resetArmed ? (
          <button type="button" className="btn btn-danger-ghost btn-block" onClick={() => setResetArmed(true)}>
            <Trash2 size={17} /> Tout effacer
          </button>
        ) : (
          <div className="reset-confirm">
            <p><strong>Es-tu sûr ?</strong> Cette action est irréversible. Exporte d’abord si nécessaire.</p>
            <div className="button-row">
              <button type="button" className="btn btn-ghost" onClick={() => setResetArmed(false)}>Non, annuler</button>
              <button type="button" className="btn btn-danger" onClick={doReset} disabled={resetting}>
                {resetting ? <Loader2 size={17} className="spin" /> : <Trash2 size={17} />}
                Oui, tout effacer
              </button>
            </div>
          </div>
        )}
      </section>

      <p className="modal-fineprint">
        Astuce : une sauvegarde avant chaque grosse importation te permet de revenir en arrière.
      </p>
    </Modal>
  )
}

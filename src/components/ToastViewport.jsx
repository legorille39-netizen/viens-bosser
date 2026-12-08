import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { useApp } from '../state/AppContext'

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
}

export default function ToastViewport() {
  const { toasts, dismissToast } = useApp()
  if (!toasts.length) return null
  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info
        return (
          <div key={toast.id} className={`toast toast-${toast.type}`} role="status">
            <span className="toast-icon"><Icon size={19} /></span>
            <span className="toast-message">{toast.message}</span>
            <button
              type="button"
              className="toast-close"
              onClick={() => dismissToast(toast.id)}
              aria-label="Fermer le message"
            >
              <X size={16} />
            </button>
          </div>
        )
      })}
    </div>
  )
}

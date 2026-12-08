import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function PageHeader({
  title,
  subtitle,
  eyebrow,
  back = true,
  backTo,
  actions,
  compact = false,
}) {
  const navigate = useNavigate()
  return (
    <header className={`page-header${compact ? ' is-compact' : ''}`}>
      <div className="page-header-main">
        {back && (
          <button
            type="button"
            className="icon-btn back-btn"
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
            aria-label="Revenir en arrière"
          >
            <ArrowLeft size={22} />
          </button>
        )}
        <div className="page-heading">
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h1>{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
        {actions && <div className="page-header-actions">{actions}</div>}
      </div>
    </header>
  )
}

import { getSubjectIcon } from '../lib/icons'
import { withAlpha } from '../lib/utils'

export default function SubjectIcon({ icon, color = '#8b5cf6', size = 'md', className = '' }) {
  const Icon = getSubjectIcon(icon)
  const dimensions = { sm: 18, md: 24, lg: 30, xl: 38 }[size] || 24
  return (
    <span
      className={`subject-icon subject-icon-${size} ${className}`}
      style={{ color, background: withAlpha(color, 0.15), borderColor: withAlpha(color, 0.22) }}
      aria-hidden="true"
    >
      <Icon size={dimensions} strokeWidth={2.1} />
    </span>
  )
}

import { clamp } from '../lib/utils'

export default function ProgressBar({ value = 0, color, height, className = '', label }) {
  const percent = clamp(Math.round(Number(value) || 0), 0, 100)
  return (
    <div
      className={`progress-track ${className}`}
      style={height ? { height } : undefined}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label || 'Progression'}
    >
      <div
        className="progress-fill"
        style={{ width: `${percent}%`, background: color || undefined }}
      />
    </div>
  )
}

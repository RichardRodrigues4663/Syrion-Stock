import './ProgressBar.css'

const TONE_CLASS = {
  brand: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  danger: 'bg-danger',
  info: 'bg-info',
}

export default function ProgressBar({ value = 0, tone = 'brand', label }) {
  const safeValue = Math.max(0, Math.min(100, value))

  return (
    <div className="sy-progress d-flex align-items-center gap-2">
      {label ? <span className="small text-secondary text-nowrap">{label}</span> : null}
      <div
        className="progress flex-grow-1"
        role="progressbar"
        aria-valuenow={safeValue}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className={`progress-bar ${TONE_CLASS[tone] ?? TONE_CLASS.brand}`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  )
}

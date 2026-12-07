import './Badge.css'

export default function Badge({ tone = 'neutral', dot = false, children, className = '' }) {
  return (
    <span className={`badge rounded-pill sy-badge sy-badge--${tone}${className ? ` ${className}` : ''}`}>
      {dot ? <span className="sy-badge__dot" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

import './Panel.css'

export default function Panel({
  title,
  subtitle,
  actions,
  children,
  className = '',
  bodyClassName = '',
  flush = false,
}) {
  return (
    <section className={`card sy-panel${className ? ` ${className}` : ''}`}>
      {(title || actions) && (
        <div className="card-header d-flex justify-content-between align-items-start gap-3">
          <div className="flex-grow-1">
            {title ? <h2 className="h6 fw-bold mb-0">{title}</h2> : null}
            {subtitle ? <p className="small text-secondary mb-0 mt-1">{subtitle}</p> : null}
          </div>
          {actions ? (
            <div className="d-flex align-items-center gap-2 flex-shrink-0">{actions}</div>
          ) : null}
        </div>
      )}
      <div className={`card-body${flush ? ' sy-panel__body--flush' : ''}${bodyClassName ? ` ${bodyClassName}` : ''}`}>
        {children}
      </div>
    </section>
  )
}

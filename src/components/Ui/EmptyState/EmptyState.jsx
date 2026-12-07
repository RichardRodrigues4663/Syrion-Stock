import Icon from '../Icon/Icon'
import './EmptyState.css'

export default function EmptyState({ icon = 'box', title, message, action }) {
  return (
    <div className="empty-state d-flex flex-column align-items-center text-center gap-3">
      <span className="empty-state__icon d-inline-flex align-items-center justify-content-center rounded-3 border bg-body-tertiary text-secondary">
        <Icon name={icon} size={22} />
      </span>
      <div>
        <p className="fw-semibold mb-0">{title}</p>
        {message ? <p className="small text-secondary mb-0 mt-1">{message}</p> : null}
      </div>
      {action}
    </div>
  )
}

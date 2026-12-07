import Icon from '../Icon/Icon'
import './StatCard.css'

export default function StatCard({ label, value, hint, icon = 'box', tone = 'brand', trend }) {
  return (
    <article className={`card h-100 stat-card stat-card--${tone}`}>
      <div className="card-body d-flex flex-column gap-2">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <span className="small fw-semibold text-secondary">{label}</span>
          <span className="stat-card__icon d-inline-flex align-items-center justify-content-center rounded-3">
            <Icon name={icon} size={17} />
          </span>
        </div>
        <strong className="stat-card__value">{value}</strong>
        <div className="d-flex flex-wrap align-items-center gap-2 small">
          {trend ? (
            <span
              className={`badge rounded-pill ${
                trend.direction === 'down'
                  ? 'bg-danger-subtle text-danger-emphasis'
                  : 'bg-success-subtle text-success-emphasis'
              }`}
            >
              <Icon name={trend.direction === 'down' ? 'arrowDown' : 'arrowUp'} size={12} />
              {trend.value}
            </span>
          ) : null}
          {hint ? <span className="text-secondary">{hint}</span> : null}
        </div>
      </div>
    </article>
  )
}

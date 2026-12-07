import './Field.css'

export default function Field({ label, htmlFor, hint, error, optional = false, children }) {
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      {label ? (
        <label className="form-label" htmlFor={htmlFor}>
          {label}
          {optional ? <span className="fw-normal text-secondary"> (opcional)</span> : null}
        </label>
      ) : null}
      {children}
      {error ? <div className="invalid-feedback d-block">{error}</div> : null}
      {!error && hint ? <div className="form-text">{hint}</div> : null}
    </div>
  )
}

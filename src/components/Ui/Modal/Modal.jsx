import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import './Modal.css'

const SIZE_CLASS = {
  sm: 'modal-sm',
  md: '',
  lg: 'modal-lg',
}

export default function Modal({ title, description, children, footer, onClose, size = 'md' }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.()
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  return createPortal(
    <div
      className="modal sy-modal d-block"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.()
      }}
    >
      <div className={`modal-dialog modal-dialog-centered modal-dialog-scrollable ${SIZE_CLASS[size] ?? ''}`}>
        <div className="modal-content border-0">
          <div className="modal-header">
            <div className="me-3">
              <h2 className="modal-title fs-5 fw-bold">{title}</h2>
              {description ? <p className="small text-secondary mb-0 mt-1">{description}</p> : null}
            </div>
            <button type="button" className="btn-close" onClick={onClose} aria-label="Fechar" />
          </div>
          <div className="modal-body">{children}</div>
          {footer ? <div className="modal-footer bg-body-tertiary">{footer}</div> : null}
        </div>
      </div>
    </div>,
    document.body,
  )
}

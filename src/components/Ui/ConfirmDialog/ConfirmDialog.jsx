import Button from '../Button/Button'
import Icon from '../Icon/Icon'
import Modal from '../Modal/Modal'

const TONE_CLASS = {
  danger: 'bg-danger-subtle text-danger-emphasis',
  warning: 'bg-warning-subtle text-warning-emphasis',
  primary: 'bg-primary-subtle text-primary-emphasis',
}

export default function ConfirmDialog({
  title,
  description,
  children,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  tone = 'primary',
  icon = 'alert',
  onConfirm,
  onCancel,
  confirmDisabled = false,
}) {
  return (
    <Modal
      title={title}
      onClose={onCancel}
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'primary'}
            onClick={onConfirm}
            disabled={confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="d-flex gap-3">
        <span
          className={`rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0 ${
            TONE_CLASS[tone] ?? TONE_CLASS.primary
          }`}
          style={{ width: 40, height: 40 }}
        >
          <Icon name={icon} size={20} />
        </span>
        <div className="pt-1">
          <p className="small text-secondary mb-0">{description}</p>
          {children}
        </div>
      </div>
    </Modal>
  )
}

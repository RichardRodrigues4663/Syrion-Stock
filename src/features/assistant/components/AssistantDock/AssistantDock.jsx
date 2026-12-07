import Icon from '../../../../components/Ui/Icon/Icon'
import useAssistant from '../../hooks/useAssistant'
import './AssistantDock.css'

export default function AssistantDock() {
  const { isOpen, openPanel } = useAssistant()

  if (isOpen) return null

  return (
    <button
      type="button"
      className="assistant-dock"
      onClick={openPanel}
      aria-label="Abrir o SYRION Intelligence"
    >
      <span className="assistant-dock__orb" aria-hidden="true">
        <Icon name="sparkles" size={18} />
      </span>
      <span className="assistant-dock__text">
        <strong>SYRION Intelligence</strong>
        <small>Pergunte sobre o estoque</small>
      </span>
    </button>
  )
}

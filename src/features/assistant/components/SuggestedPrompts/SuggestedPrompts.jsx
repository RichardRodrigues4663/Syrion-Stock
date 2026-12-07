import Icon from '../../../../components/Ui/Icon/Icon'
import useAssistant from '../../hooks/useAssistant'
import './SuggestedPrompts.css'

export default function SuggestedPrompts() {
  const { suggestions, sendMessage, isStreaming } = useAssistant()

  if (!suggestions.length) return null

  return (
    <div className="suggested-prompts">
      <p className="suggested-prompts__title">Perguntas sugeridas</p>
      <ul className="suggested-prompts__list">
        {suggestions.map((suggestion) => (
          <li key={suggestion.id}>
            <button
              type="button"
              className="suggested-prompts__item"
              onClick={() => sendMessage(suggestion.label)}
              disabled={isStreaming}
            >
              <span className="suggested-prompts__icon">
                <Icon name={suggestion.icon} size={14} />
              </span>
              <span>
                <strong>{suggestion.label}</strong>
                <small>{suggestion.description}</small>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

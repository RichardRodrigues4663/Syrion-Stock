import Icon from '../../../../components/Ui/Icon/Icon'
import ResponseCards from '../ResponseCards/ResponseCards'
import TypingIndicator from '../TypingIndicator/TypingIndicator'
import './MessageBubble.css'

function formatTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

export default function MessageBubble({ message }) {
  const isAssistant = message.role === 'assistant'
  const isStreaming = message.status === 'streaming'

  return (
    <div className={`message message--${isAssistant ? 'assistant' : 'user'}`}>
      {isAssistant ? (
        <span className="message__avatar" aria-hidden="true">
          <Icon name="sparkles" size={15} />
        </span>
      ) : null}

      <div className="message__content">
        <div
          className={`message__bubble${isStreaming ? ' is-streaming' : ''}${
            message.status === 'error' ? ' is-error' : ''
          }`}
        >
          {isAssistant && !message.text && isStreaming ? (
            <TypingIndicator />
          ) : (
            <>
              {message.text ? <p className="message__text">{message.text}</p> : null}
              {isStreaming ? <span className="message__caret" aria-hidden="true" /> : null}
              {message.status === 'error' ? (
                <span className="message__error">
                  <Icon name="alert" size={13} /> Falha ao consultar o assistente
                </span>
              ) : null}
            </>
          )}
        </div>

        {message.blocks?.length > 0 ? (
          <ResponseCards blocks={message.blocks} />
        ) : null}

        <span className="message__meta">
          {isAssistant ? 'SYRION Intelligence' : 'Você'} · {formatTime(message.createdAt)}
        </span>
      </div>
    </div>
  )
}

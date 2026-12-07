import Icon from '../../../../components/Ui/Icon/Icon'
import useAssistant from '../../hooks/useAssistant'
import MessageInput from '../MessageInput/MessageInput'
import MessageList from '../MessageList/MessageList'
import SuggestedPrompts from '../SuggestedPrompts/SuggestedPrompts'
import './ChatWindow.css'

export default function ChatWindow() {
  const {
    messages,
    context,
    conversations,
    activeConversationId,
    selectConversation,
    newConversation,
    closePanel,
    error,
    clearError,
  } = useAssistant()

  return (
    <div className="chat-window">
      <header className="chat-window__header">
        <div className="chat-window__identity">
          <span className="chat-window__orb" aria-hidden="true">
            <Icon name="sparkles" size={18} />
          </span>
          <div>
            <p className="chat-window__title">SYRION Intelligence</p>
            <p className="chat-window__context">
              <span className="chat-window__context-dot" aria-hidden="true" />
              {context.moduleLabel} · {context.pageLabel}
            </p>
          </div>
        </div>

        <div className="chat-window__actions">
          <button
            type="button"
            className="chat-window__action"
            onClick={newConversation}
            aria-label="Nova conversa"
            title="Nova conversa"
          >
            <Icon name="plus" size={17} />
          </button>
          <button
            type="button"
            className="chat-window__action"
            onClick={closePanel}
            aria-label="Fechar assistente"
            title="Fechar"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      </header>

      <div className="chat-window__conversations">
        <Icon name="history" size={14} />
        <select
          className="chat-window__select"
          value={activeConversationId}
          onChange={(event) => selectConversation(event.target.value)}
          aria-label="Selecionar conversa"
        >
          {conversations.map((conversation) => (
            <option key={conversation.id} value={conversation.id}>
              {conversation.title || 'Nova conversa'}
            </option>
          ))}
        </select>
        <span className="chat-window__count">
          {conversations.length} {conversations.length === 1 ? 'conversa' : 'conversas'}
        </span>
      </div>

      <div className="chat-window__body">
        {messages.length === 0 ? (
          <div className="chat-window__intro">
            <span className="chat-window__intro-orb" aria-hidden="true">
              <Icon name="sparkles" size={22} />
            </span>
            <h2>Como posso ajudar hoje?</h2>
            <p>
              Consulto produtos, categorias, movimentações e reposição do SYRION Stock.
              Ações que alteram dados sempre exigem confirmação.
            </p>
            <SuggestedPrompts />
          </div>
        ) : (
          <MessageList messages={messages} />
        )}
      </div>

      {error ? (
        <div className="chat-window__error" role="alert">
          <Icon name="alert" size={15} />
          <span>{error}</span>
          <button type="button" onClick={clearError} aria-label="Fechar aviso">
            <Icon name="close" size={14} />
          </button>
        </div>
      ) : null}

      <div className="chat-window__composer">
        <MessageInput />
      </div>
    </div>
  )
}

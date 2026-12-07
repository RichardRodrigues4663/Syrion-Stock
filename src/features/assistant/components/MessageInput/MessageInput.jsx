import { useState } from 'react'
import Icon from '../../../../components/Ui/Icon/Icon'
import useAssistant from '../../hooks/useAssistant'
import './MessageInput.css'

export default function MessageInput() {
  const { sendMessage, isStreaming, cancelStream } = useAssistant()
  const [value, setValue] = useState('')

  const submit = () => {
    const text = value.trim()
    if (!text || isStreaming) return

    sendMessage(text)
    setValue('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    submit()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      submit()
    }
  }

  return (
    <div className="message-input">
      <form className="message-input__form" onSubmit={handleSubmit}>
        <textarea
          className="message-input__field"
          rows={1}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Pergunte sobre produtos, movimentações ou reposição..."
          aria-label="Mensagem para o SYRION Intelligence"
        />
        {isStreaming ? (
          <button
            type="button"
            className="message-input__stop"
            onClick={cancelStream}
            aria-label="Interromper resposta"
          >
            <span aria-hidden="true" />
          </button>
        ) : (
          <button
            type="submit"
            className="message-input__send"
            disabled={!value.trim()}
            aria-label="Enviar mensagem"
          >
            <Icon name="send" size={17} />
          </button>
        )}
      </form>
      <p className="message-input__hint">
        As respostas usam dados demonstrativos. Confirme ações antes de aplicá-las.
      </p>
    </div>
  )
}

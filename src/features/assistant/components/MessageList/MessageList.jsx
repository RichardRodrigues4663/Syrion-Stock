import { useEffect, useRef } from 'react'
import MessageBubble from '../MessageBubble/MessageBubble'
import TypingIndicator from '../TypingIndicator/TypingIndicator'
import './MessageList.css'

export default function MessageList({ messages, isTyping = false }) {
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isTyping])

  return (
    <div className="message-list">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {isTyping ? (
        <div className="message message--assistant">
          <div className="message__content">
            <div className="message__bubble">
              <TypingIndicator />
            </div>
          </div>
        </div>
      ) : null}

      <div ref={endRef} />
    </div>
  )
}

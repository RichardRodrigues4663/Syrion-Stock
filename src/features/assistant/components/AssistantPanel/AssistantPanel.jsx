import { useEffect } from 'react'
import useAssistant from '../../hooks/useAssistant'
import ChatWindow from '../ChatWindow/ChatWindow'
import './AssistantPanel.css'

export default function AssistantPanel() {
  const { isOpen, closePanel } = useAssistant()

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') closePanel()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [closePanel, isOpen])

  return (
    <>
      <div
        className={`assistant-panel__scrim${isOpen ? ' is-open' : ''}`}
        onClick={closePanel}
        aria-hidden="true"
      />
      <aside
        className={`assistant-panel${isOpen ? ' is-open' : ''}`}
        aria-label="SYRION Intelligence"
        aria-hidden={!isOpen}
      >
        <ChatWindow />
      </aside>
    </>
  )
}

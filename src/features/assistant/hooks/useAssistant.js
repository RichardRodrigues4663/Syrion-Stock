import { useContext } from 'react'
import { AssistantContext } from '../context/assistant-context'

export default function useAssistant() {
  const context = useContext(AssistantContext)

  if (!context) {
    throw new Error('useAssistant deve ser usado dentro de AssistantProvider.')
  }

  return context
}

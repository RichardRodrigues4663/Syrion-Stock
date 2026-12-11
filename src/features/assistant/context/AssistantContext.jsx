import { useCallback, useState } from 'react'
import { generateId } from '../../../utils/id'
import { pageTitles } from '../../../routes/navigation'
import { getSuggestionsForPath } from '../data/promptSuggestions'
import { respondToMessage } from '../services/mockAssistant'
import { AssistantContext } from './assistant-context'

function createMessage(role, text, blocks = []) {
  return {
    id: generateId('msg'),
    role,
    text,
    blocks,
    createdAt: new Date().toISOString(),
  }
}

/**
 * Assistente SYRION Intelligence.
 *
 * Fica acima do roteador para manter a conversa aberta enquanto o usuário
 * navega. Ele recebe uma cópia dos dados do estoque (`dataSnapshot`) e não
 * conhece nenhum componente de produto.
 *
 * O backend ainda não tem rota de assistente, então a resposta é montada no
 * navegador por `services/mockAssistant.js`, sempre a partir dos dados que
 * vieram da API.
 */
export default function AssistantProvider({ children, dataSnapshot }) {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState(null)
  const [pageContext, setPageContextState] = useState({
    path: '/',
    pageLabel: pageTitles['/'],
    recordIds: [],
    filters: {},
  })

  // Mantém a mesma função entre renders para o efeito das páginas não repetir.
  const setPageContext = useCallback((nextContext) => {
    setPageContextState({
      path: nextContext.path,
      pageLabel: pageTitles[nextContext.path] ?? pageTitles['/'],
      recordIds: nextContext.recordIds ?? [],
      filters: nextContext.filters ?? {},
    })
  }, [])

  async function sendMessage(rawText) {
    const text = rawText.trim()
    if (!text || isTyping) return

    setMessages((current) => [...current, createMessage('user', text)])
    setIsTyping(true)
    setError(null)

    try {
      const response = await respondToMessage({
        message: text,
        context: pageContext,
        snapshot: dataSnapshot,
      })

      setMessages((current) => [
        ...current,
        createMessage('assistant', response.text, response.blocks),
      ])
    } catch {
      setError('Não foi possível buscar a resposta do SYRION Intelligence.')
    } finally {
      setIsTyping(false)
    }
  }

  function startNewConversation() {
    setMessages([])
    setError(null)
  }

  return (
    <AssistantContext.Provider
      value={{
        isOpen,
        openPanel: () => setIsOpen(true),
        closePanel: () => setIsOpen(false),
        pageContext,
        setPageContext,
        suggestions: getSuggestionsForPath(pageContext.path),
        messages,
        isTyping,
        error,
        clearError: () => setError(null),
        sendMessage,
        startNewConversation,
      }}
    >
      {children}
    </AssistantContext.Provider>
  )
}

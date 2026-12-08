import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { generateId } from '../../../utils/id'
import { pageSuggestions, promptSuggestions } from '../data/promptSuggestions'
import { runAssistantAction, sendMessage as requestMessage } from '../services/assistantApi'
import { AssistantContext } from './assistant-context'

function createConversation(title = 'Nova conversa') {
  const now = new Date().toISOString()
  return {
    id: generateId('conv'),
    title,
    createdAt: now,
    updatedAt: now,
    messages: [],
  }
}

function createMessage(role, overrides = {}) {
  return {
    id: generateId('msg'),
    role,
    text: '',
    blocks: [],
    status: 'done',
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

function updateConversation(threads, conversationId, updater) {
  return {
    ...threads,
    list: threads.list.map((conversation) =>
      conversation.id === conversationId ? updater(conversation) : conversation,
    ),
  }
}

function updateMessage(threads, conversationId, messageId, updater) {
  return updateConversation(threads, conversationId, (conversation) => ({
    ...conversation,
    messages: conversation.messages.map((message) =>
      message.id === messageId ? updater(message) : message,
    ),
  }))
}

/**
 * Assistente global do ecossistema SYRION.
 *
 * Fica acima do React Router para que a conversa e o estado do painel
 * sobrevivam à navegação. Não conhece componentes de estoque: recebe um
 * `dataSnapshot` genérico e um serviço de comunicação independente.
 */
export default function AssistantProvider({ children, dataSnapshot }) {
  const [threads, setThreads] = useState(() => {
    const conversation = createConversation()
    return { list: [conversation], activeId: conversation.id }
  })
  const [isOpen, setIsOpen] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState(null)
  const [pageContext, setPageContext] = useState({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'dashboard',
    pageLabel: 'Dashboard',
    path: '/',
    recordIds: [],
    filters: {},
  })

  const abortRef = useRef(null)
  const snapshotRef = useRef(dataSnapshot)

  useEffect(() => {
    snapshotRef.current = dataSnapshot
  }, [dataSnapshot])

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const activeConversation =
    threads.list.find((conversation) => conversation.id === threads.activeId) ?? threads.list[0]

  const context = useMemo(
    () => ({ ...pageContext, conversationId: threads.activeId }),
    [pageContext, threads.activeId],
  )

  const suggestions = useMemo(() => {
    const ids = pageSuggestions[pageContext.path] ?? []
    const selected = ids
      .map((id) => promptSuggestions.find((prompt) => prompt.id === id))
      .filter(Boolean)

    return selected.length > 0 ? selected : promptSuggestions.slice(0, 3)
  }, [pageContext.path])

  const setPageContextValue = useCallback((values) => {
    setPageContext((current) => ({
      ...current,
      ...values,
      module: values.module ?? current.module,
      moduleLabel: values.moduleLabel ?? current.moduleLabel,
      recordIds: values.recordIds ?? current.recordIds,
      filters: values.filters ?? current.filters,
    }))
  }, [])

  const openPanel = useCallback(() => setIsOpen(true), [])
  const closePanel = useCallback(() => setIsOpen(false), [])
  const togglePanel = useCallback(() => setIsOpen((current) => !current), [])

  const newConversation = useCallback(() => {
    const conversation = createConversation()
    setThreads((current) => ({
      list: [conversation, ...current.list],
      activeId: conversation.id,
    }))
    setError(null)
  }, [])

  const selectConversation = useCallback((conversationId) => {
    setThreads((current) => ({ ...current, activeId: conversationId }))
  }, [])

  const cancelStream = useCallback(() => {
    abortRef.current?.abort()
  }, [])

  const sendMessage = useCallback(
    async (rawText) => {
      const text = rawText?.trim()
      if (!text || isStreaming) return

      const conversationId = threads.activeId
      const userMessage = createMessage('user', { text })
      const assistantId = generateId('msg')
      const assistantMessage = createMessage('assistant', {
        id: assistantId,
        status: 'streaming',
      })

      setThreads((current) =>
        updateConversation(current, conversationId, (conversation) => ({
          ...conversation,
          title:
            conversation.messages.length === 0
              ? text.slice(0, 48)
              : conversation.title,
          updatedAt: new Date().toISOString(),
          messages: [...conversation.messages, userMessage, assistantMessage],
        })),
      )

      setIsStreaming(true)
      setError(null)

      const controller = new AbortController()
      abortRef.current = controller

      try {
        await requestMessage({
          conversationId,
          message: text,
          context,
          snapshot: snapshotRef.current,
          signal: controller.signal,
          onEvent: (event) => {
            if (event.type === 'text-delta') {
              setThreads((current) =>
                updateMessage(current, conversationId, assistantId, (message) => ({
                  ...message,
                  text: message.text + event.value,
                })),
              )
            }

            if (event.type === 'blocks') {
              setThreads((current) =>
                updateMessage(current, conversationId, assistantId, (message) => ({
                  ...message,
                  blocks: event.blocks,
                })),
              )
            }

            if (event.type === 'done') {
              setThreads((current) =>
                updateMessage(current, conversationId, assistantId, (message) => ({
                  ...message,
                  text: event.message?.text ?? message.text,
                  blocks: event.message?.blocks ?? message.blocks,
                  status: 'done',
                })),
              )
            }
          },
        })

        setThreads((current) =>
          updateMessage(current, conversationId, assistantId, (message) =>
            message.status === 'streaming' ? { ...message, status: 'done' } : message,
          ),
        )
      } catch (requestError) {
        const aborted = requestError?.name === 'AbortError'

        if (!aborted) {
          setError('Não foi possível buscar a resposta do SYRION Intelligence.')
        }

        setThreads((current) =>
          updateMessage(current, conversationId, assistantId, (message) => ({
            ...message,
            status: aborted ? 'done' : 'error',
            text:
              message.text ||
              (aborted
                ? 'Resposta interrompida.'
                : 'O assistente não conseguiu responder agora. Tente novamente.'),
          })),
        )
      } finally {
        setIsStreaming(false)
        abortRef.current = null
      }
    },
    [context, isStreaming, threads.activeId],
  )

  const confirmAction = useCallback(
    async (action) => {
      try {
        const result = await runAssistantAction({
          action,
          conversationId: threads.activeId,
          context,
        })

        const message = createMessage('assistant', {
          text: result?.message ?? 'Ação registrada.',
        })

        setThreads((current) =>
          updateConversation(current, current.activeId, (conversation) => ({
            ...conversation,
            messages: [...conversation.messages, message],
            updatedAt: new Date().toISOString(),
          })),
        )

        return result
      } catch {
        setError('Não foi possível confirmar a ação com o SYRION Intelligence.')
        return { ok: false }
      }
    },
    [context, threads.activeId],
  )

  const value = useMemo(
    () => ({
      isOpen,
      openPanel,
      closePanel,
      togglePanel,
      conversations: threads.list,
      activeConversation,
      activeConversationId: threads.activeId,
      messages: activeConversation?.messages ?? [],
      newConversation,
      selectConversation,
      sendMessage,
      cancelStream,
      isStreaming,
      error,
      clearError: () => setError(null),
      context,
      setPageContext: setPageContextValue,
      suggestions,
      confirmAction,
    }),
    [
      isOpen,
      openPanel,
      closePanel,
      togglePanel,
      threads,
      activeConversation,
      newConversation,
      selectConversation,
      sendMessage,
      cancelStream,
      isStreaming,
      error,
      context,
      setPageContextValue,
      suggestions,
      confirmAction,
    ],
  )

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>
}

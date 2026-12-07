import { apiClient } from '../../../services/apiClient'
import { createMockAssistantResponse, streamMockResponse } from './mockAssistant'

/**
 * SYRION Intelligence — camada de comunicação.
 *
 * Nenhum componente conversa com a IA diretamente. Este módulo concentra:
 *  - identificação da conversa;
 *  - envio de mensagens;
 *  - recebimento de respostas progressivas (streaming);
 *  - tratamento de erros e cancelamento.
 *
 * A integração real será feita pelo backend do SYRION Intelligence. Enquanto o
 * endpoint não existe, `USE_DEMO_RESPONSES` mantém a experiência navegável com
 * respostas geradas localmente a partir dos dados demonstrativos.
 *
 * Contrato previsto para a API:
 *   POST {API_BASE_URL}/intelligence/conversations/:conversationId/messages
 *   Body: { message, context }
 *   Resposta: JSON com `message` estruturada ou stream de eventos
 *             (text-delta, block, done, error).
 */
export const USE_DEMO_RESPONSES = true

export const ASSISTANT_ENDPOINT = '/intelligence/messages'

export class AssistantError extends Error {
  constructor(message, { cause, code = 'assistant_error' } = {}) {
    super(message)
    this.name = 'AssistantError'
    this.code = code
    this.cause = cause
  }
}

/**
 * Normaliza a resposta do backend em uma mensagem do frontend.
 * Aceita texto simples ou `blocks` estruturados.
 */
export function normalizeAssistantMessage(payload) {
  if (!payload) return null

  if (typeof payload === 'string') {
    return { text: payload, blocks: [] }
  }

  return {
    id: payload.id,
    text: payload.text ?? '',
    blocks: Array.isArray(payload.blocks) ? payload.blocks : [],
    createdAt: payload.createdAt,
    meta: payload.meta ?? null,
  }
}

/**
 * Envia uma mensagem e consome a resposta.
 *
 * @param {object} params
 * @param {string} params.conversationId
 * @param {string} params.message
 * @param {object} params.context  Contexto da aplicação (módulo, página, filtros...)
 * @param {object} params.snapshot  Dados demonstrativos disponíveis para a resposta
 * @param {AbortSignal} params.signal
 * @param {(event: object) => void} params.onEvent
 */
export async function sendMessage({
  conversationId,
  message,
  context,
  snapshot,
  signal,
  onEvent,
}) {
  if (!message?.trim()) {
    throw new AssistantError('Escreva uma mensagem para o assistente.', {
      code: 'empty_message',
    })
  }

  if (USE_DEMO_RESPONSES) {
    return streamMockResponse({ conversationId, message, context, snapshot, signal, onEvent })
  }

  const payload = await apiClient.post(
    `${ASSISTANT_ENDPOINT}`,
    { conversationId, message, context },
    { signal },
  )

  const normalized = normalizeAssistantMessage(payload)
  onEvent?.({ type: 'done', message: normalized })
  return normalized
}

/**
 * Ponto de extensão para streaming real (SSE / fetch stream).
 * Deve emitir eventos `text-delta`, `block`, `done` e `error`.
 */
export async function streamMessage({ conversationId, message, context, signal, onEvent }) {
  const response = await fetch(`${apiClient.baseUrl}${ASSISTANT_ENDPOINT}/stream`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
    body: JSON.stringify({ conversationId, message, context }),
    signal,
  })

  if (!response.ok || !response.body) {
    throw new AssistantError('Não foi possível iniciar o streaming do assistente.', {
      code: 'stream_unavailable',
    })
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''

    for (const line of lines) {
      if (!line.startsWith('data:')) continue
      const data = line.slice(5).trim()
      if (!data || data === '[DONE]') continue

      try {
        onEvent?.(JSON.parse(data))
      } catch {
        onEvent?.({ type: 'text-delta', value: data })
      }
    }
  }
}

/**
 * Placeholder de ações contextuais. O backend decide permissões e executa a
 * operação; o frontend apenas envia a intenção confirmada pelo usuário.
 */
export async function runAssistantAction({ action, conversationId, context }) {
  if (USE_DEMO_RESPONSES) {
    return {
      ok: true,
      demo: true,
      message: `Ação "${action?.label ?? action?.type}" preparada. A execução será feita pelo backend do SYRION Intelligence.`,
    }
  }

  return apiClient.post('/intelligence/actions', { action, conversationId, context })
}

export { createMockAssistantResponse }

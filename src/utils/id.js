/**
 * Gera um identificador único para registros que existem apenas no navegador
 * (movimentações da sessão e mensagens do assistente). Os IDs reais dos
 * produtos vêm do backend.
 */
export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`
  }

  return `${prefix}-${Date.now().toString(36)}`
}

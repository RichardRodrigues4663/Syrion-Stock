import { generateId } from '../utils/id'

/**
 * Serviços de movimentações.
 *
 * O backend ainda não oferece rotas de movimentação. Esta camada apenas valida
 * a operação e calcula o saldo de referência; nenhum saldo é gravado no banco.
 * O estoque definitivo continua sendo responsabilidade do backend.
 */
export function registerMovement({ product, type, quantity, reason, user = 'Ana Ribeiro' }) {
  if (!product) {
    return { ok: false, error: 'Selecione um produto para registrar a movimentação.' }
  }

  const numericQuantity = Number(quantity)

  if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
    return { ok: false, error: 'Informe uma quantidade válida.' }
  }

  const currentStock = Number(product.EstoqueAtual) || 0
  const unit = product.unidade ?? ''

  if (type === 'saida' && numericQuantity > currentStock) {
    return {
      ok: false,
      error: `Estoque insuficiente. Disponível: ${currentStock} ${unit}.`.trim(),
    }
  }

  const delta =
    type === 'entrada'
      ? numericQuantity
      : type === 'saida'
        ? -numericQuantity
        : numericQuantity - currentStock

  const nextStock = currentStock + delta

  if (nextStock < 0) {
    return { ok: false, error: 'A movimentação deixaria o estoque negativo.' }
  }

  return {
    ok: true,
    nextStock,
    persisted: false,
    movement: {
      id: generateId('mov'),
      productId: product.id,
      type,
      quantity: delta,
      reason: reason?.trim() || 'Movimentação manual',
      user,
      createdAt: new Date().toISOString(),
    },
  }
}

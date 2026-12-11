import { generateId } from '../utils/id'

/**
 * Serviços de movimentações.
 *
 * O backend ainda não tem rotas de movimentação. Esta função só valida a
 * operação e monta o registro. Nenhum saldo é gravado: o estoque definitivo
 * continua sendo responsabilidade do backend.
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

  let difference = 0

  if (type === 'entrada') {
    difference = numericQuantity
  }

  if (type === 'saida') {
    difference = -numericQuantity
  }

  if (type === 'ajuste') {
    difference = numericQuantity - currentStock
  }

  if (currentStock + difference < 0) {
    return { ok: false, error: 'A movimentação deixaria o estoque negativo.' }
  }

  return {
    ok: true,
    movement: {
      id: generateId('mov'),
      productId: product.id,
      type,
      quantity: difference,
      reason: reason?.trim() || 'Movimentação manual',
      user,
      createdAt: new Date().toISOString(),
    },
  }
}

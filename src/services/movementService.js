import { demoMovements } from '../data/movements'
import { generateId } from '../utils/id'

/**
 * Serviços de movimentações.
 *
 * `registerMovement` valida a operação e calcula o novo saldo. A gravação real
 * será responsabilidade do backend — o frontend nunca altera o banco
 * diretamente. Quando a API existir, esta é a função a ser trocada por uma
 * requisição autenticada.
 */
export async function listMovements() {
  return demoMovements.map((movement) => ({ ...movement }))
}

export function registerMovement({ product, type, quantity, reason, user = 'Ana Ribeiro' }) {
  if (!product) {
    return { ok: false, error: 'Selecione um produto para registrar a movimentação.' }
  }

  const numericQuantity = Number(quantity)

  if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
    return { ok: false, error: 'Informe uma quantidade válida.' }
  }

  if (type === 'saida' && numericQuantity > product.stock) {
    return {
      ok: false,
      error: `Estoque insuficiente. Disponível: ${product.stock} ${product.unit}.`,
    }
  }

  const delta =
    type === 'entrada'
      ? numericQuantity
      : type === 'saida'
        ? -numericQuantity
        : numericQuantity - product.stock

  const nextStock = product.stock + delta

  if (nextStock < 0) {
    return { ok: false, error: 'A movimentação deixaria o estoque negativo.' }
  }

  const timestamp = new Date().toISOString()

  return {
    ok: true,
    nextStock,
    movement: {
      id: generateId('mov'),
      productId: product.id,
      type,
      quantity: delta,
      reason: reason?.trim() || 'Movimentação manual',
      user,
      createdAt: timestamp,
    },
  }
}

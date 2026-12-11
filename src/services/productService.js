import { ApiError, apiClient } from './apiClient'

/**
 * Serviços de produtos: o único lugar que chama as rotas de produto.
 *
 * Os campos são os do backend (`nome`, `SKU`, `categoria`, `unidade`,
 * `localizacao`, `cstUnit`, `PrecoVenda`, `EstoqueAtual`, `EstoqueMin`).
 * O prefixo `/api` já vem de VITE_API_URL.
 *
 * Rotas usadas:
 *   GET    /paginarProdutos?page=1&limit=50   (paginação no backend)
 *   POST   /criarProduto
 *   PUT    /atualizarProduto
 *   DELETE /excluirProduto   (o id vai no corpo, não na URL)
 *
 * `/paginarProdutos` devolve a página. Se vier também `total`, a tela mostra
 * "Página 5 de 50". Sem `total`, a tela mostra só a página atual e sabe que há
 * mais quando a página vem cheia.
 */

export const DEFAULT_PAGE_SIZE = 50
export const PAGE_SIZE_OPTIONS = [25, 50, 100]

function toNumberOr(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeSku(value) {
  return String(value ?? '').trim().toUpperCase()
}

/** Converte qualquer entrada em um número de página válido (>= 1). */
export function normalizePage(value) {
  const parsed = Math.trunc(Number(value))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

/** Converte qualquer entrada em um limite válido (>= 1). */
export function normalizePageSize(value) {
  const parsed = Math.trunc(Number(value))
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_PAGE_SIZE
}

export function toProductPayload(product) {
  return {
    nome: String(product?.nome ?? '').trim(),
    SKU: normalizeSku(product?.SKU),
    categoria: String(product?.categoria ?? '').trim(),
    unidade: String(product?.unidade ?? '').trim(),
    localizacao: String(product?.localizacao ?? '').trim(),
    cstUnit: toNumberOr(product?.cstUnit),
    PrecoVenda: toNumberOr(product?.PrecoVenda),
    EstoqueAtual: toNumberOr(product?.EstoqueAtual),
    EstoqueMin: toNumberOr(product?.EstoqueMin),
  }
}

/**
 * Devolve `{ items, total }`. `total` é `null` quando o backend não informa a
 * quantidade de registros.
 */
export async function listProducts({ page = 1, limit = DEFAULT_PAGE_SIZE } = {}) {
  const safePage = normalizePage(page)
  const safeLimit = normalizePageSize(limit)

  const payload = await apiClient.get(`/paginarProdutos?page=${safePage}&limit=${safeLimit}`)

  // Aceita array puro (sem total) ou `{ produtos, total }`.
  const items = Array.isArray(payload) ? payload : payload?.produtos

  if (!Array.isArray(items)) {
    throw new ApiError(
      'A API não retornou a lista de produtos. Confira VITE_API_URL e se o backend está em execução.',
    )
  }

  const total = Number(payload?.total)

  return {
    items,
    total: Number.isFinite(total) && total >= 0 ? total : null,
  }
}

/** Cria o produto. A conferência é feita pela página recarregada. */
export async function createProduct(product) {
  await apiClient.post('/criarProduto', toProductPayload(product))
}

export async function updateProduct(product) {
  const id = product?.id

  if (id === undefined || id === null || id === '') {
    throw new ApiError('O produto não tem id. Não é possível atualizar o registro.')
  }

  await apiClient.put('/atualizarProduto', { ...toProductPayload(product), id })
}

export async function deleteProduct(productId) {
  if (productId === undefined || productId === null || productId === '') {
    throw new ApiError('O produto não tem id. Não é possível excluir o registro.')
  }

  await apiClient.delete('/excluirProduto', { id: productId })
}

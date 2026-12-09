import { ApiError, apiClient } from './apiClient'

/**
 * Serviços de produtos.
 *
 * O backend é a fonte oficial do contrato: os registros usam os campos
 * `nome, SKU, categoria, unidade, localizacao, cstUnit, PrecoVenda,
 * EstoqueAtual, EstoqueMin`. Nenhuma conversão para um modelo antigo é feita.
 *
 * Rotas disponíveis no backend (o prefixo `/api` já vem de VITE_API_URL):
 *   GET    /buscarProdutos
 *   POST   /criarProduto       (201, corpo: string de confirmação)
 *   PUT    /atualizarProduto   (200, corpo: { mensagem } ou { erro })
 *   DELETE /excluirProduto     (200, corpo: { id } — o id vai no corpo, não na URL)
 *   POST   /produtos/importar
 *
 * Como o backend não devolve o registro gravado, cada escrita é confirmada por
 * uma nova consulta antes de atualizar o estado da aplicação.
 */

function toNumberOr(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function normalizeSku(value) {
  return String(value ?? '').trim().toUpperCase()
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

export async function listProducts() {
  const payload = await apiClient.get('/buscarProdutos')

  if (!Array.isArray(payload)) {
    throw new ApiError(
      'A API não retornou a lista de produtos. Confira VITE_API_URL e se o backend está em execução.',
    )
  }

  return payload
}

export async function getProductById(id) {
  const products = await listProducts()
  return products.find((product) => String(product.id) === String(id)) ?? null
}

export async function createProduct(product) {
  const payload = toProductPayload(product)

  await apiClient.post('/criarProduto', payload)

  const products = await listProducts()
  const created = products.find((item) => normalizeSku(item.SKU) === payload.SKU)

  if (!created) {
    throw new ApiError(
      'O backend respondeu à requisição, mas o produto não aparece na consulta. Verifique os dados no banco.',
    )
  }

  return { created, products }
}

export async function updateProduct(product) {
  const id = product?.id

  if (id === undefined || id === null || id === '') {
    throw new ApiError('O produto não tem id. Não é possível atualizar o registro.')
  }

  await apiClient.put('/atualizarProduto', { ...toProductPayload(product), id })

  const products = await listProducts()
  const updated = products.find((item) => String(item.id) === String(id))

  if (!updated) {
    throw new ApiError(
      'O backend respondeu à requisição, mas o produto não aparece na consulta. Verifique os dados no banco.',
    )
  }

  return { updated, products }
}

export async function deleteProduct(productId) {
  if (productId === undefined || productId === null || productId === '') {
    throw new ApiError('O produto não tem id. Não é possível excluir o registro.')
  }

  await apiClient.delete('/excluirProduto', { id: productId })

  const products = await listProducts()
  const stillThere = products.some((item) => String(item.id) === String(productId))

  if (stillThere) {
    throw new ApiError(
      'O backend respondeu à requisição, mas o produto continua na consulta. Verifique os dados no banco.',
    )
  }

  return { products }
}

export async function importProducts(products = []) {
  if (!Array.isArray(products) || products.length === 0) {
    throw new ApiError('Informe ao menos um produto para importar.')
  }

  return apiClient.post('/produtos/importar', products.map(toProductPayload))
}

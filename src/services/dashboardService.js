import { ApiError, apiClient } from './apiClient'
import { CATEGORY_ACCENTS } from '../utils/inventory'
import { formatMonthShort } from '../utils/formatters'

/**
 * Serviço do Dashboard.
 *
 * Uma chamada só: GET /dashboard. A rota devolve os totais do catálogo
 * inteiro, já calculados no banco. Enquanto ela não existir no backend, a
 * chamada falha e o hook usa os produtos da primeira página.
 *
 * Contrato esperado:
 *   { estoque, categorias, reposicao }
 * `mes`, `tendencia` e `movimentacoes` são opcionais: sem eles, a tela usa as
 * movimentações da sessão. Veja o README para a lista completa dos campos.
 */

const DASHBOARD_ROUTE = '/dashboard'
const MAX_REPLENISHMENT = 8
const TREND_MONTHS = 6

function toNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

function toText(value) {
  return String(value ?? '').trim()
}

function toArray(value) {
  return Array.isArray(value) ? value : []
}

/** Valor por unidade do estoque. Usado para ordenar a reposição. */
function toCoverage(product) {
  const minimum = toNumber(product.EstoqueMin)
  return minimum > 0 ? toNumber(product.EstoqueAtual) / minimum : 0
}

function normalizeCategory(item, index) {
  const name = toText(item?.categoria ?? item?.name) || 'Sem categoria'

  return {
    id: name,
    name,
    accent: CATEGORY_ACCENTS[index % CATEGORY_ACCENTS.length],
    productCount: toNumber(item?.produtos ?? item?.productCount),
    units: toNumber(item?.unidades ?? item?.units),
    value: toNumber(item?.valor ?? item?.value),
  }
}

function normalizeProduct(item) {
  return {
    id: item?.id,
    nome: toText(item?.nome),
    SKU: toText(item?.SKU),
    categoria: toText(item?.categoria),
    unidade: toText(item?.unidade),
    localizacao: toText(item?.localizacao),
    cstUnit: toNumber(item?.cstUnit),
    PrecoVenda: toNumber(item?.PrecoVenda),
    EstoqueAtual: toNumber(item?.EstoqueAtual),
    EstoqueMin: toNumber(item?.EstoqueMin),
  }
}

function normalizeTrendMonth(item) {
  const key = toText(item?.mes ?? item?.key)
  // Meio-dia evita que o fuso mude o mês.
  const date = key ? new Date(`${key}-01T12:00:00`) : null

  return {
    key,
    label: date && !Number.isNaN(date.getTime()) ? formatMonthShort(date) : key,
    entries: toNumber(item?.entradas ?? item?.entries),
    exits: toNumber(item?.saidas ?? item?.exits),
    adjustments: toNumber(item?.ajustes ?? item?.adjustments),
  }
}

function normalizeMovement(item, index) {
  const createdAt = item?.criadoEm ?? item?.createdAt ?? null
  const productId = item?.produtoId ?? item?.productId

  return {
    id: item?.id ?? `${productId ?? 'mov'}-${createdAt ?? index}`,
    productId,
    productName: toText(item?.produtoNome ?? item?.productName),
    type: toText(item?.tipo ?? item?.type) || 'ajuste',
    quantity: toNumber(item?.quantidade ?? item?.quantity),
    reason: toText(item?.motivo ?? item?.reason) || 'Movimentação manual',
    createdAt,
  }
}

/**
 * Converte a resposta da rota no formato que os componentes já usam.
 * Se o corpo não tiver `estoque`, a rota está incompleta e a tela usa o
 * fallback.
 */
export function normalizeDashboard(payload) {
  if (!payload || typeof payload !== 'object' || !payload.estoque) {
    throw new ApiError('A rota /dashboard não devolveu os totais de estoque.')
  }

  const stock = payload.estoque

  return {
    estoque: {
      totalProdutos: toNumber(stock.totalProdutos),
      totalCategorias: toNumber(stock.totalCategorias),
      valorTotal: toNumber(stock.valorTotal),
      unidadesTotais: toNumber(stock.unidadesTotais),
      abaixoMinimo: toNumber(stock.abaixoMinimo),
    },
    categorias: toArray(payload.categorias)
      .map(normalizeCategory)
      .sort((a, b) => b.value - a.value),
    reposicao: toArray(payload.reposicao)
      .map(normalizeProduct)
      .sort((a, b) => toCoverage(a) - toCoverage(b))
      .slice(0, MAX_REPLENISHMENT),
    // Movimentações ainda não têm tabela no banco. Quando a rota não manda
    // esses campos, a tela usa os registros da sessão.
    mes: payload.mes
      ? {
          entries: toNumber(payload.mes.entradas ?? payload.mes.entries),
          exits: toNumber(payload.mes.saidas ?? payload.mes.exits),
          adjustments: toNumber(payload.mes.ajustes ?? payload.mes.adjustments),
        }
      : null,
    tendencia: Array.isArray(payload.tendencia)
      ? payload.tendencia
          .map(normalizeTrendMonth)
          .sort((a, b) => a.key.localeCompare(b.key))
          .slice(-TREND_MONTHS)
      : null,
    movimentacoes: Array.isArray(payload.movimentacoes)
      ? payload.movimentacoes
          .map(normalizeMovement)
          .sort(
            (a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime(),
          )
      : null,
  }
}

export async function getDashboard() {
  const payload = await apiClient.get(DASHBOARD_ROUTE)
  return normalizeDashboard(payload)
}

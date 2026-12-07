import {
  formatCurrency,
  formatDate,
  formatNumber,
  formatPercent,
} from '../../../utils/formatters'
import {
  getCategoryBreakdown,
  getLowStockProducts,
  getMovementTotals,
  getReplenishmentPriority,
  getStockStatusMeta,
  getSuggestedQuantity,
  MOVEMENT_TYPE_META,
  sumStockUnits,
  sumStockValue,
} from '../../../utils/inventory'

const MAX_ROWS = 6

function productName(products, productId) {
  return products.find((product) => product.id === productId)?.name ?? 'Produto removido'
}

function productValue(product) {
  return product.stock * product.costPrice
}

function lowStockResponse({ products, categories, context }) {
  const lowStock = getLowStockProducts(products)
  const blocked = lowStock.filter((product) => product.stock <= 0).length

  if (lowStock.length === 0) {
    return {
      text: 'Nenhum produto está abaixo do estoque mínimo neste momento. O inventário está equilibrado.',
      blocks: [
        {
          type: 'alert',
          tone: 'success',
          title: 'Estoque saudável',
          text: 'Todos os itens monitorados estão acima do ponto de reposição.',
        },
      ],
    }
  }

  return {
    text: `Encontrei ${lowStock.length} ${
      lowStock.length === 1 ? 'produto que precisa' : 'produtos que precisam'
    } de reposição${context?.pageLabel ? ` enquanto você está em ${context.pageLabel}` : ''}. ${
      blocked > 0 ? `${blocked} sem estoque.` : ''
    }`,
    blocks: [
      {
        type: 'metrics',
        items: [
          { label: 'Itens em alerta', value: formatNumber(lowStock.length), tone: 'warning' },
          { label: 'Sem estoque', value: formatNumber(blocked), tone: 'danger' },
          {
            label: 'Custo estimado',
            value: formatCurrency(
              lowStock.reduce(
                (total, product) => total + getSuggestedQuantity(product) * product.costPrice,
                0,
              ),
            ),
            tone: 'brand',
          },
        ],
      },
      {
        type: 'table',
        title: 'Produtos abaixo do mínimo',
        columns: [
          { key: 'name', label: 'Produto' },
          { key: 'category', label: 'Categoria' },
          { key: 'stock', label: 'Estoque', align: 'right' },
          { key: 'minimum', label: 'Mínimo', align: 'right' },
          { key: 'suggested', label: 'Sugestão', align: 'right' },
        ],
        rows: lowStock.slice(0, MAX_ROWS).map((product) => ({
          id: product.id,
          name: product.name,
          category:
            categories.find((category) => category.id === product.categoryId)?.name ?? '—',
          stock: `${product.stock} ${product.unit}`,
          minimum: `${product.minStock} ${product.unit}`,
          suggested: `${getSuggestedQuantity(product)} ${product.unit}`,
        })),
      },
      {
        type: 'alert',
        tone: 'warning',
        title: 'Prioridade sugerida',
        text: lowStock
          .slice(0, 2)
          .map(
            (product) =>
              `${product.name} (${
                getReplenishmentPriority(product) === 'critical' ? 'crítico' : 'alto'
              })`,
          )
          .join(' · '),
      },
    ],
  }
}

function inventoryValueResponse({ products, categories }) {
  const totalValue = sumStockValue(products)
  const totalUnits = sumStockUnits(products)
  const breakdown = getCategoryBreakdown(products, categories).slice(0, 5)

  return {
    text: `O inventário atual soma ${formatNumber(totalUnits)} unidades e ${formatCurrency(
      totalValue,
    )} em valor de custo.`,
    blocks: [
      {
        type: 'metrics',
        items: [
          { label: 'Valor em custo', value: formatCurrency(totalValue), tone: 'brand' },
          { label: 'Unidades', value: formatNumber(totalUnits) },
          { label: 'Produtos ativos', value: formatNumber(products.length) },
        ],
      },
      {
        type: 'chart',
        title: 'Valor por categoria',
        chartType: 'bar',
        data: breakdown.map((item) => ({
          label: item.name,
          value: Math.round(item.value),
        })),
        format: 'currency',
      },
      {
        type: 'table',
        title: 'Detalhamento',
        columns: [
          { key: 'name', label: 'Categoria' },
          { key: 'products', label: 'Produtos', align: 'right' },
          { key: 'units', label: 'Unidades', align: 'right' },
          { key: 'value', label: 'Valor', align: 'right' },
        ],
        rows: breakdown.map((item) => ({
          id: item.id,
          name: item.name,
          products: formatNumber(item.productCount),
          units: formatNumber(item.units),
          value: formatCurrency(item.value),
        })),
      },
    ],
  }
}

function recentMovementsResponse({ movements, products }) {
  const totals = getMovementTotals(movements)
  const recent = movements.slice(0, MAX_ROWS)

  return {
    text: `Este mês registramos ${formatNumber(totals.entries)} unidades de entrada e ${formatNumber(
      totals.exits,
    )} de saída.`,
    blocks: [
      {
        type: 'metrics',
        items: [
          { label: 'Entradas no mês', value: formatNumber(totals.entries), tone: 'success' },
          { label: 'Saídas no mês', value: formatNumber(totals.exits), tone: 'danger' },
          { label: 'Ajustes', value: formatNumber(totals.adjustments), tone: 'info' },
        ],
      },
      {
        type: 'table',
        title: 'Últimas movimentações',
        columns: [
          { key: 'product', label: 'Produto' },
          { key: 'type', label: 'Tipo' },
          { key: 'quantity', label: 'Qtd.', align: 'right' },
          { key: 'date', label: 'Data', align: 'right' },
        ],
        rows: recent.map((movement) => ({
          id: movement.id,
          product: productName(products, movement.productId),
          type: MOVEMENT_TYPE_META[movement.type]?.label ?? movement.type,
          quantity: `${movement.quantity > 0 ? '+' : ''}${movement.quantity}`,
          date: formatDate(movement.createdAt),
        })),
      },
    ],
  }
}

function categorySummaryResponse({ products, categories }) {
  const breakdown = getCategoryBreakdown(products, categories)
  const totalValue = sumStockValue(products) || 1

  return {
    text: `O estoque está distribuído em ${categories.length} categorias. ${
      breakdown[0] ? `${breakdown[0].name} concentra o maior valor.` : ''
    }`,
    blocks: [
      {
        type: 'chart',
        title: 'Unidades por categoria',
        chartType: 'bar',
        data: breakdown.map((item) => ({ label: item.name, value: item.units })),
        format: 'number',
      },
      {
        type: 'table',
        columns: [
          { key: 'name', label: 'Categoria' },
          { key: 'share', label: 'Participação', align: 'right' },
          { key: 'value', label: 'Valor', align: 'right' },
        ],
        rows: breakdown.map((item) => ({
          id: item.id,
          name: item.name,
          share: formatPercent((item.value / totalValue) * 100),
          value: formatCurrency(item.value),
        })),
      },
    ],
  }
}

function productLookupResponse({ products, categories, context }) {
  const filters = context?.filters ?? {}
  const search = (filters.search ?? '').toLowerCase().trim()

  const matches = search
    ? products.filter(
        (product) =>
          product.name.toLowerCase().includes(search) ||
          product.sku.toLowerCase().includes(search),
      )
    : products.slice(0, MAX_ROWS)

  const first = matches[0]

  return {
    text: search
      ? `Encontrei ${matches.length} ${
          matches.length === 1 ? 'produto' : 'produtos'
        } para "${filters.search}".`
      : 'Estes são os produtos do catálogo demonstrativo.',
    blocks: [
      {
        type: 'table',
        title: search ? 'Resultado da busca' : 'Produtos',
        columns: [
          { key: 'name', label: 'Produto' },
          { key: 'sku', label: 'SKU' },
          { key: 'stock', label: 'Estoque', align: 'right' },
          { key: 'status', label: 'Situação', align: 'right' },
        ],
        rows: matches.slice(0, MAX_ROWS).map((product) => ({
          id: product.id,
          name: product.name,
          sku: product.sku,
          stock: `${product.stock} ${product.unit}`,
          status: getStockStatusMeta(product).label,
        })),
      },
      {
        type: 'product',
        product: first
          ? {
              name: first.name,
              sku: first.sku,
              category:
                categories.find((category) => category.id === first.categoryId)?.name ??
                'Sem categoria',
              stock: first.stock,
              unit: first.unit,
              minimum: first.minStock,
              costPrice: first.costPrice,
              salePrice: first.salePrice,
              status: getStockStatusMeta(first).label,
              statusTone: getStockStatusMeta(first).tone,
              value: productValue(first),
            }
          : null,
      },
    ],
  }
}

function actionResponse({ intent }) {
  const configs = {
    'create-product': {
      title: 'Confirmar cadastro de produto',
      description:
        'Abrir o cadastro de produto com os dados informados. A gravação será feita pelo backend com as permissões do usuário.',
      action: {
        type: 'product.create',
        label: 'Abrir cadastro de produto',
        route: '/produtos',
      },
    },
    'adjust-stock': {
      title: 'Confirmar ajuste de estoque',
      description:
        'Registrar um ajuste de inventário. A operação exige confirmação e validação de permissão no backend.',
      action: {
        type: 'stock.adjust',
        label: 'Revisar ajuste',
        route: '/movimentacoes',
      },
    },
  }

  const config = configs[intent] ?? configs['create-product']

  return {
    text: 'Posso preparar essa operação, mas qualquer alteração de dados precisa da sua confirmação e é executada pelo backend.',
    blocks: [
      {
        type: 'confirmation',
        title: config.title,
        description: config.description,
        confirmLabel: config.action.label,
        action: config.action,
      },
    ],
  }
}

function pageAwareFallback({ products, context }) {
  const lowStock = getLowStockProducts(products)

  return {
    text: `Sou o SYRION Intelligence, o assistente do SYRION Stock. Posso consultar produtos, categorias, movimentações e reposição. ${
      context?.pageLabel ? `Você está em ${context.pageLabel}.` : ''
    }`,
    blocks: [
      {
        type: 'metrics',
        items: [
          { label: 'Produtos', value: formatNumber(products.length) },
          { label: 'Abaixo do mínimo', value: formatNumber(lowStock.length), tone: 'warning' },
          { label: 'Valor em estoque', value: formatCurrency(sumStockValue(products)) },
        ],
      },
      {
        type: 'alert',
        tone: 'info',
        title: 'Ambiente demonstrativo',
        text: 'As respostas usam os dados locais da aplicação. A integração real será feita pelo backend do SYRION Intelligence.',
      },
    ],
  }
}

function resolveIntent(message) {
  const text = message.toLowerCase()

  if (/(reposi|repor|abaixo do m|estoque baixo|falta|acabando|alerta)/.test(text)) {
    return lowStockResponse
  }
  if (/(valor|investido|custo|patrim|total em estoque)/.test(text)) {
    return inventoryValueResponse
  }
  if (/(movimenta|entrada|saída|saida|ajuste|histórico|historico)/.test(text)) {
    return recentMovementsResponse
  }
  if (/(categoria|distribui|segment)/.test(text)) {
    return categorySummaryResponse
  }
  if (/(cadastr|novo produto|adicionar produto)/.test(text)) {
    return (params) => actionResponse({ ...params, intent: 'create-product' })
  }
  if (/(ajustar|corrigir|inventário|inventario)/.test(text)) {
    return (params) => actionResponse({ ...params, intent: 'adjust-stock' })
  }
  if (/(produto|sku|buscar|procurar|item)/.test(text)) {
    return productLookupResponse
  }

  return pageAwareFallback
}

/**
 * Resposta demonstrativa local. Mantida isolada dos componentes e substituível
 * pela resposta real da API sem alterar a interface.
 */
export function createMockAssistantResponse({ message, context, snapshot }) {
  const builder = resolveIntent(message)

  return builder({
    message,
    context,
    products: snapshot?.products ?? [],
    categories: snapshot?.categories ?? [],
    movements: snapshot?.movements ?? [],
  })
}

const sleep = (ms, signal) =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms)
    signal?.addEventListener(
      'abort',
      () => {
        clearTimeout(timer)
        reject(new DOMException('Aborted', 'AbortError'))
      },
      { once: true },
    )
  })

/**
 * Simula o streaming da resposta real, emitindo os mesmos eventos que a API
 * do SYRION Intelligence deverá emitir (`text-delta`, `blocks`, `done`).
 */
export async function streamMockResponse({ message, context, snapshot, signal, onEvent }) {
  const response = createMockAssistantResponse({ message, context, snapshot })

  onEvent?.({ type: 'start' })
  await sleep(320, signal)

  const words = response.text.split(' ')
  let buffer = ''

  for (const word of words) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError')
    buffer += `${word} `
    onEvent?.({ type: 'text-delta', value: `${word} ` })
    await sleep(18, signal)
  }

  if (response.blocks.length > 0) {
    await sleep(180, signal)
    onEvent?.({ type: 'blocks', blocks: response.blocks })
  }

  const finalMessage = { text: buffer.trim(), blocks: response.blocks }
  onEvent?.({ type: 'done', message: finalMessage })

  return finalMessage
}

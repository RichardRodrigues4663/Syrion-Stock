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
  getStockQuantity,
  getStockStatusMeta,
  getStockValue,
  getSuggestedQuantity,
  MOVEMENT_TYPE_META,
  sumStockUnits,
  sumStockValue,
} from '../../../utils/inventory'

const MAX_ROWS = 6

function productName(products, productId) {
  return (
    products.find((product) => String(product.id) === String(productId))?.nome ??
    'Produto removido'
  )
}

function stockLabel(product) {
  return `${getStockQuantity(product)} ${product.unidade ?? ''}`.trim()
}

function minimumLabel(product) {
  return `${Number(product.EstoqueMin) || 0} ${product.unidade ?? ''}`.trim()
}

function lowStockResponse({ products, context }) {
  const lowStock = getLowStockProducts(products)
  const blocked = lowStock.filter((product) => getStockQuantity(product) <= 0).length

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
                (total, product) =>
                  total + getSuggestedQuantity(product) * (Number(product.cstUnit) || 0),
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
          { key: 'nome', label: 'Produto' },
          { key: 'categoria', label: 'Categoria' },
          { key: 'estoque', label: 'Estoque', align: 'right' },
          { key: 'minimo', label: 'Mínimo', align: 'right' },
          { key: 'sugestao', label: 'Sugestão', align: 'right' },
        ],
        rows: lowStock.slice(0, MAX_ROWS).map((product) => ({
          id: product.id,
          nome: product.nome,
          categoria: product.categoria || '—',
          estoque: stockLabel(product),
          minimo: minimumLabel(product),
          sugestao: `${getSuggestedQuantity(product)} ${product.unidade ?? ''}`.trim(),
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
              `${product.nome} (${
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
          { key: 'nome', label: 'Categoria' },
          { key: 'produtos', label: 'Produtos', align: 'right' },
          { key: 'unidades', label: 'Unidades', align: 'right' },
          { key: 'valor', label: 'Valor', align: 'right' },
        ],
        rows: breakdown.map((item) => ({
          id: item.id,
          nome: item.name,
          produtos: formatNumber(item.productCount),
          unidades: formatNumber(item.units),
          valor: formatCurrency(item.value),
        })),
      },
    ],
  }
}

function recentMovementsResponse({ movements, products }) {
  const totals = getMovementTotals(movements)
  const recent = movements.slice(0, MAX_ROWS)

  return {
    text: `Nesta sessão registramos ${formatNumber(
      totals.entries,
    )} unidades de entrada e ${formatNumber(totals.exits)} de saída. O backend ainda não possui rota de movimentações.`,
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
          { key: 'produto', label: 'Produto' },
          { key: 'tipo', label: 'Tipo' },
          { key: 'quantidade', label: 'Qtd.', align: 'right' },
          { key: 'data', label: 'Data', align: 'right' },
        ],
        rows: recent.map((movement) => ({
          id: movement.id,
          produto: productName(products, movement.productId),
          tipo: MOVEMENT_TYPE_META[movement.type]?.label ?? movement.type,
          quantidade: `${movement.quantity > 0 ? '+' : ''}${movement.quantity}`,
          data: formatDate(movement.createdAt),
        })),
      },
    ],
  }
}

function categorySummaryResponse({ products, categories }) {
  const breakdown = getCategoryBreakdown(products, categories)
  const totalValue = sumStockValue(products) || 1

  return {
    text: `O estoque está distribuído em ${breakdown.length} categorias. ${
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
          { key: 'nome', label: 'Categoria' },
          { key: 'participacao', label: 'Participação', align: 'right' },
          { key: 'valor', label: 'Valor', align: 'right' },
        ],
        rows: breakdown.map((item) => ({
          id: item.id,
          nome: item.name,
          participacao: formatPercent((item.value / totalValue) * 100),
          valor: formatCurrency(item.value),
        })),
      },
    ],
  }
}

function productLookupResponse({ products, context }) {
  const filters = context?.filters ?? {}
  const search = (filters.search ?? '').toLowerCase().trim()

  const matches = search
    ? products.filter(
        (product) =>
          String(product.nome ?? '').toLowerCase().includes(search) ||
          String(product.SKU ?? '').toLowerCase().includes(search),
      )
    : products.slice(0, MAX_ROWS)

  const first = matches[0]

  return {
    text: search
      ? `Encontrei ${matches.length} ${
          matches.length === 1 ? 'produto' : 'produtos'
        } para "${filters.search}".`
      : 'Estes são os produtos cadastrados no backend do SYRION Stock.',
    blocks: [
      {
        type: 'table',
        title: search ? 'Resultado da busca' : 'Produtos',
        columns: [
          { key: 'nome', label: 'Produto' },
          { key: 'SKU', label: 'SKU' },
          { key: 'estoque', label: 'Estoque', align: 'right' },
          { key: 'situacao', label: 'Situação', align: 'right' },
        ],
        rows: matches.slice(0, MAX_ROWS).map((product) => ({
          id: product.id,
          nome: product.nome,
          SKU: product.SKU,
          estoque: stockLabel(product),
          situacao: getStockStatusMeta(product).label,
        })),
      },
      {
        type: 'product',
        product: first
          ? {
              nome: first.nome,
              SKU: first.SKU,
              categoria: first.categoria || 'Sem categoria',
              unidade: first.unidade,
              EstoqueAtual: getStockQuantity(first),
              EstoqueMin: Number(first.EstoqueMin) || 0,
              PrecoVenda: first.PrecoVenda,
              valor: getStockValue(first),
              status: getStockStatusMeta(first).label,
              statusTone: getStockStatusMeta(first).tone,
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
        'Abrir o cadastro de produto com os dados informados. A gravação é feita pelo backend com as permissões do usuário.',
      action: {
        type: 'product.create',
        label: 'Abrir cadastro de produto',
        route: '/produtos',
      },
    },
    'adjust-stock': {
      title: 'Confirmar ajuste de estoque',
      description:
        'Registrar um ajuste de inventário. O backend ainda não possui rota de movimentação; a operação depende desse suporte.',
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
        title: 'Origem dos dados',
        text: 'Os produtos vêm do backend do SYRION Stock (GET /buscarProdutos). Categorias e movimentações ainda dependem de rotas no backend.',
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
 * Resposta local do assistente. Mantida isolada dos componentes e substituível
 * pela resposta real da API sem alterar a interface. Usa apenas os dados
 * recebidos do backend no snapshot.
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

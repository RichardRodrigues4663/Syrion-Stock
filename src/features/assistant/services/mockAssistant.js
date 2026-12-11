import { formatCurrency, formatDate, formatNumber, formatPercent } from '../../../utils/formatters'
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

/**
 * Respostas do SYRION Intelligence.
 *
 * O backend ainda não tem rota de assistente, então a resposta é montada aqui,
 * com os dados que o front-end já recebeu da API. Quando a rota existir, basta
 * trocar `respondToMessage` por uma chamada HTTP: os componentes não mudam.
 */

const MAX_ROWS = 6

function productName(products, productId) {
  const product = products.find((item) => String(item.id) === String(productId))
  return product?.nome ?? 'Produto removido'
}

function stockLabel(product) {
  return `${getStockQuantity(product)} ${product.unidade ?? ''}`.trim()
}

function minimumLabel(product) {
  return `${Number(product.EstoqueMin) || 0} ${product.unidade ?? ''}`.trim()
}

function lowStockResponse({ products, context }) {
  const lowStock = getLowStockProducts(products)
  const withoutStock = lowStock.filter((product) => getStockQuantity(product) <= 0).length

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

  const itemLabel = lowStock.length === 1 ? 'produto que precisa' : 'produtos que precisam'
  let text = `Encontrei ${lowStock.length} ${itemLabel} de reposição.`

  if (context?.pageLabel) {
    text += ` Você está em ${context.pageLabel}.`
  }

  if (withoutStock > 0) {
    text += ` ${withoutStock} sem estoque.`
  }

  const estimatedCost = lowStock.reduce(
    (total, product) => total + getSuggestedQuantity(product) * (Number(product.cstUnit) || 0),
    0,
  )

  return {
    text,
    blocks: [
      {
        type: 'metrics',
        items: [
          { label: 'Itens em alerta', value: formatNumber(lowStock.length), tone: 'warning' },
          { label: 'Sem estoque', value: formatNumber(withoutStock), tone: 'danger' },
          { label: 'Custo estimado', value: formatCurrency(estimatedCost), tone: 'brand' },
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
          .map((product) => {
            const priority = getReplenishmentPriority(product)
            return `${product.nome} (${priority === 'critical' ? 'crítico' : 'alto'})`
          })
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
    )} unidades de entrada e ${formatNumber(totals.exits)} de saída. O backend ainda não tem rota de movimentações.`,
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
  const largestCategory = breakdown[0]

  let text = `O estoque está distribuído em ${breakdown.length} categorias.`

  if (largestCategory) {
    text += ` ${largestCategory.name} concentra o maior valor.`
  }

  return {
    text,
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
  const search = String(filters.search ?? '').toLowerCase().trim()

  const matches = search
    ? products.filter((product) => {
        const name = String(product.nome ?? '').toLowerCase()
        const sku = String(product.SKU ?? '').toLowerCase()
        return name.includes(search) || sku.includes(search)
      })
    : products.slice(0, MAX_ROWS)

  const first = matches[0]
  const firstStatus = first ? getStockStatusMeta(first) : null

  let text = 'Estes são os produtos cadastrados no backend do SYRION Stock.'

  if (search) {
    const itemLabel = matches.length === 1 ? 'produto' : 'produtos'
    text = `Encontrei ${matches.length} ${itemLabel} para "${filters.search}".`
  }

  return {
    text,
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
              status: firstStatus.label,
              statusTone: firstStatus.tone,
            }
          : null,
      },
    ],
  }
}

const ACTION_PLANS = {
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
      'Registrar um ajuste de inventário. O backend ainda não tem rota de movimentação, então a operação depende desse suporte.',
    action: {
      type: 'stock.adjust',
      label: 'Revisar ajuste',
      route: '/movimentacoes',
    },
  },
}

function actionResponse(intent) {
  const plan = ACTION_PLANS[intent] ?? ACTION_PLANS['create-product']

  return {
    text: 'Posso preparar essa operação, mas qualquer alteração de dados precisa da sua confirmação e é executada pelo backend.',
    blocks: [
      {
        type: 'confirmation',
        title: plan.title,
        description: plan.description,
        confirmLabel: plan.action.label,
        action: plan.action,
      },
    ],
  }
}

function pageAwareFallback({ products, context }) {
  const lowStock = getLowStockProducts(products)

  let text = 'Sou o SYRION Intelligence, o assistente do SYRION Stock. Posso consultar produtos, categorias, movimentações e reposição.'

  if (context?.pageLabel) {
    text += ` Você está em ${context.pageLabel}.`
  }

  return {
    text,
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

/**
 * Regras de intenção. A primeira que der match define o tipo de resposta.
 */
const INTENT_RULES = [
  {
    pattern: /(reposi|repor|abaixo do m|estoque baixo|falta|acabando|alerta)/,
    build: lowStockResponse,
  },
  {
    pattern: /(valor|investido|custo|patrim|total em estoque)/,
    build: inventoryValueResponse,
  },
  {
    pattern: /(movimenta|entrada|saída|saida|ajuste|histórico|historico)/,
    build: recentMovementsResponse,
  },
  { pattern: /(categoria|distribui|segment)/, build: categorySummaryResponse },
  {
    pattern: /(cadastr|novo produto|adicionar produto)/,
    build: () => actionResponse('create-product'),
  },
  {
    pattern: /(ajustar|corrigir|inventário|inventario)/,
    build: () => actionResponse('adjust-stock'),
  },
  { pattern: /(produto|sku|buscar|procurar|item)/, build: productLookupResponse },
]

function buildResponse({ message, context, snapshot }) {
  const text = message.toLowerCase()
  const rule = INTENT_RULES.find((candidate) => candidate.pattern.test(text))

  const build = rule ? rule.build : pageAwareFallback

  return build({
    message,
    context,
    products: snapshot?.products ?? [],
    categories: snapshot?.categories ?? [],
    movements: snapshot?.movements ?? [],
  })
}

/**
 * Devolve a resposta do assistente depois de uma pausa curta, para a interface
 * mostrar o indicador de digitação.
 */
export async function respondToMessage(params) {
  await new Promise((resolve) => {
    setTimeout(resolve, 600)
  })

  return buildResponse(params)
}

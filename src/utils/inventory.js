import { formatMonthShort, toMonthKey } from './formatters'

export const STOCK_STATUS_META = {
  out: { label: 'Sem estoque', tone: 'danger' },
  critical: { label: 'Crítico', tone: 'danger' },
  attention: { label: 'Atenção', tone: 'warning' },
  healthy: { label: 'Saudável', tone: 'success' },
}

export const MOVEMENT_TYPE_META = {
  entrada: { label: 'Entrada', tone: 'success' },
  saida: { label: 'Saída', tone: 'danger' },
  ajuste: { label: 'Ajuste', tone: 'info' },
}

export const REPLENISHMENT_PRIORITY_META = {
  critical: { label: 'Crítico', tone: 'danger' },
  high: { label: 'Alto', tone: 'warning' },
  medium: { label: 'Médio', tone: 'neutral' },
}

export const CATEGORY_ACCENTS = ['blue', 'amber', 'teal', 'violet', 'green', 'slate']

function toNumber(value, fallback = 0) {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function getStockQuantity(product) {
  return toNumber(product?.EstoqueAtual)
}

export function getStockMinimum(product) {
  return toNumber(product?.EstoqueMin)
}

export function getStockValue(product) {
  return getStockQuantity(product) * toNumber(product?.cstUnit)
}

export function getStockStatus(product) {
  if (!product) return 'out'

  const stock = getStockQuantity(product)
  const minimum = getStockMinimum(product)

  if (stock <= 0) return 'out'
  if (stock <= minimum) return 'critical'
  if (stock <= Math.ceil(minimum * 1.25)) return 'attention'
  return 'healthy'
}

export function getStockStatusMeta(product) {
  return STOCK_STATUS_META[getStockStatus(product)]
}

export function sumStockValue(products = []) {
  return products.reduce((total, product) => total + getStockValue(product), 0)
}

export function sumStockUnits(products = []) {
  return products.reduce((total, product) => total + getStockQuantity(product), 0)
}

export function getLowStockProducts(products = []) {
  return products
    .filter((product) => getStockQuantity(product) <= getStockMinimum(product))
    .sort((a, b) => {
      const minimumA = getStockMinimum(a)
      const minimumB = getStockMinimum(b)
      const ratioA = minimumA > 0 ? getStockQuantity(a) / minimumA : 0
      const ratioB = minimumB > 0 ? getStockQuantity(b) / minimumB : 0
      return ratioA - ratioB
    })
}

export function getSuggestedQuantity(product) {
  const minimum = getStockMinimum(product)
  const target = Math.max(minimum * 2, minimum + 10)
  return Math.max(Math.ceil(target - getStockQuantity(product)), 1)
}

export function getReplenishmentPriority(product) {
  const stock = getStockQuantity(product)
  const minimum = getStockMinimum(product)

  if (stock <= 0 || stock <= minimum * 0.5) return 'critical'
  if (stock <= minimum) return 'high'
  return 'medium'
}

export function getReorderCost(product) {
  return getSuggestedQuantity(product) * toNumber(product?.cstUnit)
}

export function getStockLevel(product) {
  const minimum = getStockMinimum(product)
  if (minimum <= 0) return 100

  const level = (getStockQuantity(product) / (minimum * 2)) * 100
  return Math.max(0, Math.min(100, Math.round(level)))
}

/**
 * Categorias derivadas do campo textual `categoria` dos produtos.
 * O backend não tem rota de categorias: a lista é sempre calculada a partir
 * dos produtos retornados por `GET /buscarProdutos`.
 */
export function getProductCategories(products = []) {
  const names = []

  products.forEach((product) => {
    const name = String(product?.categoria ?? '').trim()
    if (!name) return
    const exists = names.some((item) => item.toLowerCase() === name.toLowerCase())
    if (!exists) names.push(name)
  })

  return names
    .sort((a, b) => a.localeCompare(b, 'pt-BR'))
    .map((name, index) => ({
      id: name,
      name,
      accent: CATEGORY_ACCENTS[index % CATEGORY_ACCENTS.length],
    }))
}

function isFromCategory(product, category) {
  return (
    String(product?.categoria ?? '').trim().toLowerCase() ===
    String(category?.id ?? '').trim().toLowerCase()
  )
}

export function getCategoryBreakdown(products = [], categories = []) {
  return categories
    .map((category) => {
      const items = products.filter((product) => isFromCategory(product, category))
      return {
        id: category.id,
        name: category.name,
        accent: category.accent,
        productCount: items.length,
        units: sumStockUnits(items),
        value: sumStockValue(items),
      }
    })
    .sort((a, b) => b.value - a.value)
}

function getMonthStart(offset = 0) {
  const now = new Date()
  return new Date(now.getFullYear(), now.getMonth() + offset, 1)
}

export function getMovementTotals(movements = []) {
  const currentKey = toMonthKey(new Date())
  return movements
    .filter((movement) => toMonthKey(movement.createdAt) === currentKey)
    .reduce(
      (totals, movement) => {
        if (movement.type === 'entrada') totals.entries += movement.quantity
        if (movement.type === 'saida') totals.exits += Math.abs(movement.quantity)
        if (movement.type === 'ajuste') totals.adjustments += 1
        return totals
      },
      { entries: 0, exits: 0, adjustments: 0 },
    )
}

export function getMovementTrend(movements = [], months = 6) {
  const buckets = []

  for (let offset = months - 1; offset >= 0; offset -= 1) {
    const date = getMonthStart(-offset)
    buckets.push({
      key: toMonthKey(date),
      label: formatMonthShort(date),
      entries: 0,
      exits: 0,
      adjustments: 0,
    })
  }

  const lookup = new Map(buckets.map((bucket) => [bucket.key, bucket]))

  movements.forEach((movement) => {
    const bucket = lookup.get(toMonthKey(movement.createdAt))
    if (!bucket) return
    if (movement.type === 'entrada') bucket.entries += movement.quantity
    if (movement.type === 'saida') bucket.exits += Math.abs(movement.quantity)
    if (movement.type === 'ajuste') bucket.adjustments += 1
  })

  return buckets
}

export function sortMovements(movements = []) {
  return [...movements].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

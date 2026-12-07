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

export function getStockStatus(product) {
  if (!product || product.stock <= 0) return 'out'
  if (product.stock <= product.minStock) return 'critical'
  if (product.stock <= Math.ceil(product.minStock * 1.25)) return 'attention'
  return 'healthy'
}

export function getStockStatusMeta(product) {
  return STOCK_STATUS_META[getStockStatus(product)]
}

export function sumStockValue(products = []) {
  return products.reduce((total, product) => total + product.stock * product.costPrice, 0)
}

export function sumStockUnits(products = []) {
  return products.reduce((total, product) => total + product.stock, 0)
}

export function getLowStockProducts(products = []) {
  return products
    .filter((product) => product.stock <= product.minStock)
    .sort((a, b) => {
      const ratioA = a.minStock > 0 ? a.stock / a.minStock : 0
      const ratioB = b.minStock > 0 ? b.stock / b.minStock : 0
      return ratioA - ratioB
    })
}

export function getSuggestedQuantity(product) {
  const target = Math.max(product.minStock * 2, product.minStock + 10)
  return Math.max(Math.ceil(target - product.stock), 1)
}

export function getReplenishmentPriority(product) {
  if (product.stock <= 0 || product.stock <= product.minStock * 0.5) return 'critical'
  if (product.stock <= product.minStock) return 'high'
  return 'medium'
}

export function getReorderCost(product) {
  return getSuggestedQuantity(product) * product.costPrice
}

export function getStockLevel(product) {
  if (product.minStock <= 0) return 100
  const level = (product.stock / (product.minStock * 2)) * 100
  return Math.max(0, Math.min(100, Math.round(level)))
}

export function getCategoryBreakdown(products = [], categories = []) {
  return categories
    .map((category) => {
      const items = products.filter((product) => product.categoryId === category.id)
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

import { demoCategories } from '../data/categories'
import { generateId } from '../utils/id'

/**
 * Serviços de categorias.
 * A persistência real será delegada ao backend; aqui os registros são montados
 * localmente para manter o frontend navegável com dados demonstrativos.
 */
export async function listCategories() {
  return demoCategories.map((category) => ({ ...category }))
}

export function createCategory(input) {
  return {
    id: generateId('cat'),
    name: input.name,
    description: input.description ?? '',
    accent: input.accent ?? 'blue',
    createdAt: new Date().toISOString(),
  }
}

export function updateCategoryRecord(category, changes) {
  return {
    ...category,
    name: changes.name,
    description: changes.description ?? '',
    accent: changes.accent ?? category.accent,
  }
}

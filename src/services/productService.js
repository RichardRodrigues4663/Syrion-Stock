import { demoProducts } from '../data/products'
import { generateId } from '../utils/id'

/**
 * Serviços de produtos.
 *
 * Ponto de integração: quando o backend do SYRION Stock existir, as leituras
 * devem passar pelo `apiClient` e as escritas devem aguardar a resposta da API.
 * Enquanto isso, as funções montam registros demonstrativos usados pelo estado
 * global da aplicação.
 */
export async function listProducts() {
  return demoProducts.map((product) => ({ ...product }))
}

export async function getProductById(id) {
  const product = demoProducts.find((item) => item.id === id)
  return product ? { ...product } : null
}

export function createProduct(input) {
  const timestamp = new Date().toISOString()

  return {
    id: generateId('prd'),
    sku: input.sku,
    name: input.name,
    categoryId: input.categoryId,
    unit: input.unit,
    costPrice: Number(input.costPrice),
    salePrice: Number(input.salePrice),
    stock: Number(input.stock),
    minStock: Number(input.minStock),
    location: input.location ?? '',
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export function updateProductRecord(product, changes) {
  return {
    ...product,
    ...changes,
    costPrice: Number(changes.costPrice),
    salePrice: Number(changes.salePrice),
    stock: Number(changes.stock),
    minStock: Number(changes.minStock),
    updatedAt: new Date().toISOString(),
  }
}

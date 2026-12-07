import { useCallback, useMemo, useState } from 'react'
import { StockContext } from './stockContext'
import { demoCategories } from '../data/categories'
import { demoProducts } from '../data/products'
import { demoMovements } from '../data/movements'
import { createCategory, updateCategoryRecord } from '../services/categoryService'
import { createProduct, updateProductRecord } from '../services/productService'
import { registerMovement as buildMovement } from '../services/movementService'

/**
 * Estado demonstrativo compartilhado entre as páginas.
 *
 * As operações abaixo são o único ponto em que o SYRION Stock altera dados.
 * Na integração com o backend, cada operação deve chamar o serviço HTTP
 * correspondente e atualizar o estado com a resposta da API.
 */
export default function StockProvider({ children }) {
  const [products, setProducts] = useState(demoProducts)
  const [categories, setCategories] = useState(demoCategories)
  const [movements, setMovements] = useState(demoMovements)

  const addProduct = useCallback((input) => {
    const product = createProduct(input)
    setProducts((current) => [product, ...current])
    return product
  }, [])

  const editProduct = useCallback((productId, changes) => {
    setProducts((current) =>
      current.map((product) =>
        product.id === productId ? updateProductRecord(product, changes) : product,
      ),
    )
  }, [])

  const removeProduct = useCallback((productId) => {
    setProducts((current) => current.filter((product) => product.id !== productId))
  }, [])

  const addCategory = useCallback((input) => {
    const category = createCategory(input)
    setCategories((current) => [...current, category])
    return category
  }, [])

  const editCategory = useCallback((categoryId, changes) => {
    setCategories((current) =>
      current.map((category) =>
        category.id === categoryId ? updateCategoryRecord(category, changes) : category,
      ),
    )
  }, [])

  const removeCategory = useCallback(
    (categoryId) => {
      if (products.some((product) => product.categoryId === categoryId)) {
        return false
      }

      setCategories((current) => current.filter((category) => category.id !== categoryId))
      return true
    },
    [products],
  )

  const registerMovement = useCallback(
    ({ productId, type, quantity, reason }) => {
      const product = products.find((item) => item.id === productId)
      const result = buildMovement({ product, type, quantity, reason })

      if (!result.ok) return result

      setProducts((current) =>
        current.map((item) =>
          item.id === productId
            ? { ...item, stock: result.nextStock, updatedAt: result.movement.createdAt }
            : item,
        ),
      )
      setMovements((current) => [result.movement, ...current])

      return result
    },
    [products],
  )

  const value = useMemo(
    () => ({
      products,
      categories,
      movements,
      addProduct,
      editProduct,
      removeProduct,
      addCategory,
      editCategory,
      removeCategory,
      registerMovement,
    }),
    [
      products,
      categories,
      movements,
      addProduct,
      editProduct,
      removeProduct,
      addCategory,
      editCategory,
      removeCategory,
      registerMovement,
    ],
  )

  return <StockContext.Provider value={value}>{children}</StockContext.Provider>
}

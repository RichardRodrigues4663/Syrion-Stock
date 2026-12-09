import { useCallback, useEffect, useMemo, useState } from 'react'
import { StockContext } from './stockContext'
import { createProduct, deleteProduct, listProducts, updateProduct } from '../services/productService'
import { registerMovement as buildMovement } from '../services/movementService'
import { getProductCategories } from '../utils/inventory'

/**
 * Estado compartilhado entre as páginas.
 *
 * Os produtos vêm sempre do backend (`GET /buscarProdutos`) e usam os campos
 * oficiais: `id, nome, SKU, categoria, unidade, localizacao, cstUnit,
 * PrecoVenda, EstoqueAtual, EstoqueMin`.
 *
 * Cada escrita chama a API e substitui o estado pela lista confirmada pelo
 * backend. O backend não tem rotas de categorias nem de movimentações: as
 * categorias são derivadas dos produtos e as movimentações ficam apenas na
 * memória desta sessão, com aviso explícito na interface.
 */
export default function StockProvider({ children }) {
  const [products, setProducts] = useState([])
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const list = await listProducts()
      setProducts(list)
      return list
    } catch (loadError) {
      setProducts([])
      setError(loadError?.message ?? 'Não foi possível carregar os produtos.')
      return []
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    listProducts()
      .then((list) => {
        if (!active) return
        setProducts(list)
        setError(null)
      })
      .catch((loadError) => {
        if (!active) return
        setProducts([])
        setError(loadError?.message ?? 'Não foi possível carregar os produtos.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const categories = useMemo(() => getProductCategories(products), [products])

  const addProduct = useCallback(async (input) => {
    const { created, products: confirmed } = await createProduct(input)
    setProducts(confirmed)
    setError(null)
    return created
  }, [])

  const editProduct = useCallback(async (productId, changes) => {
    const { updated, products: confirmed } = await updateProduct({ ...changes, id: productId })
    setProducts(confirmed)
    setError(null)
    return updated
  }, [])

  const removeProduct = useCallback(async (productId) => {
    const { products: confirmed } = await deleteProduct(productId)
    setProducts(confirmed)
    setError(null)
  }, [])

  const registerMovement = useCallback(
    ({ productId, type, quantity, reason }) => {
      const product = products.find((item) => String(item.id) === String(productId))
      const result = buildMovement({ product, type, quantity, reason })

      if (!result.ok) return result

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
      loading,
      error,
      refresh: loadProducts,
      addProduct,
      editProduct,
      removeProduct,
      registerMovement,
    }),
    [
      products,
      categories,
      movements,
      loading,
      error,
      loadProducts,
      addProduct,
      editProduct,
      removeProduct,
      registerMovement,
    ],
  )

  return <StockContext.Provider value={value}>{children}</StockContext.Provider>
}

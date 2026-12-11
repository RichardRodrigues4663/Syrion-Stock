import { useCallback, useEffect, useState } from 'react'
import { StockContext } from './stockContext'
import { createProduct, deleteProduct, listProducts, updateProduct } from '../services/productService'
import { registerMovement as buildMovement } from '../services/movementService'
import { getProductCategories } from '../utils/inventory'

const LOAD_ERROR = 'Não foi possível carregar os produtos.'

/**
 * Busca a lista de produtos e devolve o resultado sem mexer no estado.
 * Assim a carga inicial e o botão "tentar novamente" usam o mesmo código.
 */
async function fetchProducts() {
  try {
    const { items } = await listProducts()
    return { products: items, error: null }
  } catch (loadError) {
    return { products: [], error: loadError?.message ?? LOAD_ERROR }
  }
}

/**
 * Estado compartilhado entre as páginas.
 *
 * Os produtos vêm sempre do backend (`GET /buscarProdutos`) e usam os campos
 * oficiais: `id, nome, SKU, categoria, unidade, localizacao, cstUnit,
 * PrecoVenda, EstoqueAtual, EstoqueMin`.
 *
 * Aqui fica só a primeira página da lista, para Dashboard, barra lateral e
 * categorias. A paginação da tela de Produtos tem estado próprio
 * (`usePagedProducts`) e não muda estes números.
 *
 * O backend não tem rotas de categorias nem de movimentações: as categorias
 * são derivadas dos produtos e as movimentações ficam apenas na memória desta
 * sessão, com aviso explícito na interface.
 */
export default function StockProvider({ children }) {
  const [products, setProducts] = useState([])
  const [movements, setMovements] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let ignoreResult = false

    fetchProducts().then((result) => {
      if (ignoreResult) return
      setProducts(result.products)
      setError(result.error)
      setLoading(false)
    })

    return () => {
      ignoreResult = true
    }
  }, [])

  const reloadProducts = useCallback(async () => {
    setLoading(true)
    setError(null)

    const result = await fetchProducts()

    setProducts(result.products)
    setError(result.error)
    setLoading(false)
  }, [])

  async function createProductAndReload(input) {
    await createProduct(input)
    await reloadProducts()
  }

  async function updateProductAndReload(productId, changes) {
    await updateProduct({ ...changes, id: productId })
    await reloadProducts()
  }

  async function deleteProductAndReload(productId) {
    await deleteProduct(productId)
    await reloadProducts()
  }

  function registerMovement({ productId, type, quantity, reason }) {
    const product = products.find((item) => String(item.id) === String(productId))
    const result = buildMovement({ product, type, quantity, reason })

    if (!result.ok) return result

    setMovements((current) => [result.movement, ...current])
    return result
  }

  return (
    <StockContext.Provider
      value={{
        products,
        categories: getProductCategories(products),
        movements,
        loading,
        error,
        reloadProducts,
        createProduct: createProductAndReload,
        updateProduct: updateProductAndReload,
        deleteProduct: deleteProductAndReload,
        registerMovement,
      }}
    >
      {children}
    </StockContext.Provider>
  )
}

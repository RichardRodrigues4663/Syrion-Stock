import { useCallback, useEffect, useRef, useState } from 'react'
import {
  DEFAULT_PAGE_SIZE,
  listProducts,
  normalizePage,
  normalizePageSize,
} from '../services/productService'

const LOAD_ERROR = 'Não foi possível carregar os produtos.'

function toResult({ items, total }, page, pageSize) {
  let totalPages = null

  if (total !== null) {
    totalPages = Math.max(1, Math.ceil(total / pageSize))
  }

  return {
    page,
    pageSize,
    items,
    total,
    totalPages,
    // Sem o total do backend, a única pista é a página ter vindo cheia.
    hasMore: totalPages !== null ? page < totalPages : items.length >= pageSize,
  }
}

/**
 * Busca uma página. Se ela vier vazia (sobra de uma exclusão), tenta a
 * anterior, para a tela nunca ficar em uma página em branco.
 */
async function fetchPage(page, pageSize) {
  const safePage = normalizePage(page)
  const safeSize = normalizePageSize(pageSize)

  const result = await listProducts({ page: safePage, limit: safeSize })

  if (result.items.length > 0 || safePage === 1) {
    return toResult(result, safePage, safeSize)
  }

  const previousPage = safePage - 1
  const previous = await listProducts({ page: previousPage, limit: safeSize })

  return toResult(previous, previousPage, safeSize)
}

/**
 * Paginação da tela de Produtos.
 *
 * Fica aqui, e não no StockProvider, para que trocar de página não mude os
 * números do Dashboard, da barra lateral e das categorias.
 */
export default function usePagedProducts() {
  const [state, setState] = useState({
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
    items: [],
    total: null,
    totalPages: null,
    hasMore: false,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Cada carga tem um número. Uma resposta antiga não sobrescreve a nova.
  const requestId = useRef(0)

  const load = useCallback(async (targetPage, targetSize) => {
    const request = requestId.current + 1
    requestId.current = request

    setLoading(true)
    setError(null)

    try {
      const result = await fetchPage(targetPage, targetSize)

      if (request !== requestId.current) return null

      setState(result)
      return result.items
    } catch (loadError) {
      if (request !== requestId.current) return null

      setState((current) => ({
        ...current,
        items: [],
        total: null,
        totalPages: null,
        hasMore: false,
      }))
      setError(loadError?.message ?? LOAD_ERROR)

      return null
    } finally {
      if (request === requestId.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    let ignoreResult = false

    fetchPage(1, DEFAULT_PAGE_SIZE)
      .then((result) => {
        if (ignoreResult) return
        setState(result)
      })
      .catch((loadError) => {
        if (ignoreResult) return
        setError(loadError?.message ?? LOAD_ERROR)
      })
      .finally(() => {
        if (ignoreResult) return
        setLoading(false)
      })

    return () => {
      ignoreResult = true
    }
  }, [])

  return {
    ...state,
    loading,
    error,
    goToPage: (nextPage) => load(nextPage, state.pageSize),
    changePageSize: (nextSize) => load(1, nextSize),
    reload: () => load(state.page, state.pageSize),
  }
}

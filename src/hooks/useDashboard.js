import { useCallback, useEffect, useRef, useState } from 'react'
import { getDashboard } from '../services/dashboardService'

/**
 * Dados do Dashboard vindos de GET /dashboard.
 *
 * Se a rota não responder (404, rede ou corpo inválido), `data` fica `null`
 * e `usingFallback` fica `true`. A tela continua funcionando com os produtos
 * da primeira página. Nada é mostrado como erro.
 */
export default function useDashboard() {
  const [data, setData] = useState(null)
  const [usingFallback, setUsingFallback] = useState(false)
  const [loading, setLoading] = useState(true)

  // Cada carga tem um número. Uma resposta antiga não sobrescreve a nova.
  const requestId = useRef(0)

  useEffect(() => {
    let ignoreResult = false

    const request = requestId.current + 1
    requestId.current = request

    getDashboard()
      .then((result) => {
        if (ignoreResult || request !== requestId.current) return
        setData(result)
        setUsingFallback(false)
      })
      .catch(() => {
        if (ignoreResult || request !== requestId.current) return
        setData(null)
        setUsingFallback(true)
      })
      .finally(() => {
        if (ignoreResult || request !== requestId.current) return
        setLoading(false)
      })

    return () => {
      ignoreResult = true
    }
  }, [])

  const load = useCallback(async () => {
    const request = requestId.current + 1
    requestId.current = request

    setLoading(true)

    try {
      const result = await getDashboard()

      if (request !== requestId.current) return null

      setData(result)
      setUsingFallback(false)
      return result
    } catch {
      if (request !== requestId.current) return null

      setData(null)
      setUsingFallback(true)
      return null
    } finally {
      if (request === requestId.current) setLoading(false)
    }
  }, [])

  return { data, usingFallback, loading, reload: load }
}

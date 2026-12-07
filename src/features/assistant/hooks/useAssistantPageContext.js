import { useEffect, useMemo } from 'react'
import useAssistant from './useAssistant'

/**
 * Publica no assistente o contexto da página atual.
 * Envie apenas dados de navegação/filtro — nunca informações sensíveis.
 */
export default function useAssistantPageContext(config) {
  const { setPageContext } = useAssistant()
  const serialized = JSON.stringify(config ?? {})

  const value = useMemo(() => JSON.parse(serialized), [serialized])

  useEffect(() => {
    setPageContext(value)
  }, [setPageContext, value])
}

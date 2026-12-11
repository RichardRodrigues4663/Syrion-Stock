import { useEffect } from 'react'
import useAssistant from './useAssistant'

/**
 * Publica no assistente qual página está aberta e quais registros ela mostra.
 * Só dados de navegação e filtro são enviados, nunca informação sensível.
 */
export default function useAssistantPageContext({ path, recordIds = [], filters = {} }) {
  const { setPageContext } = useAssistant()

  // Compara a configuração como texto para não atualizar o assistente a cada render.
  const configKey = JSON.stringify({ path, recordIds, filters })

  useEffect(() => {
    setPageContext(JSON.parse(configKey))
  }, [configKey, setPageContext])
}

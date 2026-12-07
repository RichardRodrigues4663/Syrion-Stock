import { useMemo } from 'react'
import AssistantProvider from '../features/assistant/context/AssistantContext'
import useStock from '../hooks/useStock'

/**
 * Ponte entre o módulo e o assistente.
 * O SYRION Intelligence recebe apenas o snapshot necessário para responder;
 * nenhum componente do assistente importa o estado de estoque.
 */
export default function AssistantHost({ children }) {
  const { products, categories, movements } = useStock()
  const snapshot = useMemo(
    () => ({ products, categories, movements }),
    [products, categories, movements],
  )

  return <AssistantProvider dataSnapshot={snapshot}>{children}</AssistantProvider>
}

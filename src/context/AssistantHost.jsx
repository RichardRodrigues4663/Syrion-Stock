import AssistantProvider from '../features/assistant/context/AssistantContext'
import useStock from '../hooks/useStock'

/**
 * Ponte entre o estoque e o assistente.
 * O SYRION Intelligence recebe uma cópia simples dos dados que usa; nenhum
 * componente do assistente importa o estado de estoque.
 */
export default function AssistantHost({ children }) {
  const { products, categories, movements } = useStock()

  return (
    <AssistantProvider dataSnapshot={{ products, categories, movements }}>
      {children}
    </AssistantProvider>
  )
}

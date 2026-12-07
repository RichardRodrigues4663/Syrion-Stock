import AssistantPanel from '../../../features/assistant/components/AssistantPanel/AssistantPanel'

/**
 * Ponto de montagem do painel do assistente no layout compartilhado.
 * O assistente permanece montado durante toda a navegação, preservando a
 * conversa ativa e o histórico de conversas.
 */
export default function AssistantPanelSlot() {
  return <AssistantPanel />
}

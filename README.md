# SYRION Stock

Frontend do **SYRION Stock**, módulo de gestão de estoque do ecossistema **SYRION**, desenvolvido pela **SYSNEX**.

O projeto foi construído em um diretório independente, utilizando o `DASHBOARD-TEMPLATE` apenas como referência arquitetural (React + Vite + React Router, componentes em pastas próprias com JSX/CSS separados e dados demonstrativos isolados).

## Tecnologias

- React 19
- JavaScript (ES Modules)
- React Router 7 (`createBrowserRouter` + layout compartilhado com `Outlet`)
- Vite 7
- Bootstrap 5.3 (grid, componentes e utilitários) com tema derivado dos tokens em `src/styles`
- Chart.js 4 + react-chartjs-2 (gráficos do dashboard)
- ESLint

O Bootstrap é a base dos componentes de interface; cores, tipografia, sombras e o assistente continuam definidos pelos tokens do SYRION.

## Como executar

```bash
npm install
npm run dev
```

Aplicação disponível em `http://localhost:5173`.

Outros comandos:

```bash
npm run build   # build de produção
npm run preview # pré-visualização do build
npm run lint    # análise estática
```

> Nenhuma variável de ambiente é obrigatória para rodar com dados demonstrativos. A variável `VITE_API_URL` (veja `.env.example`) será usada quando o backend existir.

## Estrutura de diretórios

```
src/
  assets/                       # marca do produto
  components/
    Layout/
      AppLayout/                # shell com Sidebar, Topbar, Outlet e assistente
      Sidebar/
      Topbar/
      PageHeader/
      AssistantDock/            # slot do dock do assistente
      AssistantPanel/           # slot do painel do assistente
    Ui/                         # design system reutilizável
      Badge/ Button/ ConfirmDialog/ DataTable/ EmptyState/
      Field/ Icon/ Modal/ Panel/ ProgressBar/ SearchInput/ StatCard/
    Dashboard/                  # peças do dashboard de estoque
      LowStockTable/ MovementTrendChart/ RecentMovements/ StockByCategoryChart/
    Products/ProductFormModal/
    Categories/CategoryFormModal/
    Movements/MovementFormModal/
    Replenishment/ReplenishmentSummary/
  features/assistant/           # SYRION Intelligence (independente e reutilizável)
    components/
      AssistantDock/ AssistantPanel/ ChatWindow/ MessageList/ MessageBubble/
      MessageInput/ SuggestedPrompts/ TypingIndicator/ ResponseCards/
    context/                    # AssistantContext.jsx + objeto de contexto
    hooks/                      # useAssistant, useAssistantPageContext
    services/                   # assistantApi.js + respostas demonstrativas
    data/                       # sugestões de perguntas
  context/                      # StockProvider + AssistantHost
  data/                         # produtos, categorias e movimentações demonstrativos
  hooks/                        # useStock
  pages/                        # Dashboard, Produtos, Categorias, Movimentações, Reposição
  routes/                       # configuração do React Router e navegação
  services/                     # apiClient, productService, categoryService, movementService
  styles/                       # tokens e estilos globais
  utils/                        # formatadores, métricas de estoque, IDs
```

Cada componente possui pasta própria com `.jsx` e `.css`, seguindo a convenção do template.

## Rotas

| Rota             | Página                          |
| ---------------- | ------------------------------- |
| `/`              | Dashboard                       |
| `/produtos`      | Produtos (cadastro/edição/exclusão) |
| `/categorias`    | Categorias                      |
| `/movimentacoes` | Movimentações (entrada/saída/ajuste) |
| `/reposicao`     | Central de reposição            |

Todas as páginas são renderizadas dentro do `AppLayout`, que mantém sidebar, topbar, dock e painel do assistente montados entre navegações.

## Funcionalidades

- **Dashboard**: valor em estoque, SKUs, itens abaixo do mínimo, fluxo mensal, distribuição por categoria, reposição prioritária e atividade recente.
- **Produtos**: busca, filtros por categoria/situação, cadastro, edição, exclusão confirmada e indicador de cobertura.
- **Categorias**: cartões com participação no valor total, criação, edição e exclusão protegida quando há produtos vinculados.
- **Movimentações**: filtros por tipo, busca, registro de entradas/saídas/ajustes com validação de estoque e atualização do saldo.
- **Reposição**: priorização, sugestão de compra, seleção de itens, investimento estimado e confirmação de solicitação.

Os dados são **demonstrativos** e mantidos em memória pelo `StockProvider`; ao recarregar a página, o estado volta ao conjunto inicial.

## SYRION Intelligence

O assistente é uma feature isolada em `src/features/assistant`:

- **Dock compacto**: botão flutuante sempre acessível.
- **Painel expandido**: conversa com histórico, sugestões, indicador de digitação, respostas estruturadas e múltiplas conversas.
- **Estado global**: provider acima do React Router, portanto a conversa não é perdida ao navegar ou fechar/abrir o painel.
- **Contexto da aplicação**: módulo, página, rota, identificadores e filtros são publicados via `useAssistantPageContext` e enviados ao serviço.
- **Respostas estruturadas**: `ResponseCards` renderiza texto, métricas, tabelas, gráficos, alertas, cartões de produto e confirmações.
- **Comunicação**: `assistantApi.js` concentra envio, streaming, cancelamento e erros; a resposta real será fornecida pelo backend. Nenhum componente chama IA diretamente e nenhuma credencial vive no frontend.

### Integração futura

Os pontos de troca estão documentados no código:

1. `src/features/assistant/services/assistantApi.js` — substituir `USE_DEMO_RESPONSES` pelo endpoint/stream real do SYRION Intelligence e implementar `streamMessage` (SSE) conforme o contrato descrito.
2. `src/features/assistant/services/mockAssistant.js` — pode ser removido após a integração; a interface não depende dele.
3. `src/services/apiClient.js` — cliente HTTP com base URL, erros e cancelamento.
4. `src/context/StockProvider.jsx` — cada ação (`addProduct`, `registerMovement`, etc.) deve passar a chamar o serviço HTTP e usar a resposta da API.
5. `src/features/assistant/context/AssistantContext.jsx` — estruturas prontas para persistir conversas no backend (`conversations` com várias mensagens e IDs).

Ações propostas pelo assistente (cadastro, ajuste, reposição) usam o bloco `confirmation`: o frontend apenas envia a intenção confirmada; permissões e execução pertencem ao backend.

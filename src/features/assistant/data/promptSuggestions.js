export const promptSuggestions = [
  {
    id: 'low-stock',
    label: 'Quais produtos precisam de reposição?',
    description: 'Lista itens abaixo do estoque mínimo.',
    icon: 'alert',
  },
  {
    id: 'inventory-value',
    label: 'Qual é o valor total do estoque?',
    description: 'Resumo financeiro do inventário atual.',
    icon: 'trendUp',
  },
  {
    id: 'recent-movements',
    label: 'Mostre as últimas movimentações.',
    description: 'Entradas, saídas e ajustes recentes.',
    icon: 'transfer',
  },
  {
    id: 'category-summary',
    label: 'Resuma o estoque por categoria.',
    description: 'Distribuição de itens e valores.',
    icon: 'tags',
  },
  {
    id: 'register-product',
    label: 'Quero cadastrar um novo produto.',
    description: 'Prepara o cadastro com confirmação.',
    icon: 'plus',
  },
]

export const pageSuggestions = {
  '/produtos': ['low-stock', 'inventory-value', 'register-product'],
  '/categorias': ['category-summary', 'inventory-value'],
  '/movimentacoes': ['recent-movements', 'low-stock'],
  '/reposicao': ['low-stock', 'category-summary'],
  '/': ['low-stock', 'inventory-value', 'recent-movements'],
}

export const navigationSections = [
  {
    label: 'Visão geral',
    items: [{ to: '/', label: 'Dashboard', icon: 'dashboard', end: true }],
  },
  {
    label: 'Cadastros',
    items: [
      { to: '/produtos', label: 'Produtos', icon: 'box' },
      { to: '/categorias', label: 'Categorias', icon: 'tags' },
    ],
  },
  {
    label: 'Operação',
    items: [
      { to: '/movimentacoes', label: 'Movimentações', icon: 'transfer' },
      { to: '/reposicao', label: 'Reposição', icon: 'alert', badge: 'lowStock' },
    ],
  },
]

export const pageTitles = {
  '/': 'Dashboard',
  '/produtos': 'Produtos',
  '/categorias': 'Categorias',
  '/movimentacoes': 'Movimentações',
  '/reposicao': 'Reposição',
}

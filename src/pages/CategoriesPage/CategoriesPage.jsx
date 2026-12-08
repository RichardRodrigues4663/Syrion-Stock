import { useMemo, useState } from 'react'
import Button from '../../components/Ui/Button/Button'
import EmptyState from '../../components/Ui/EmptyState/EmptyState'
import Icon from '../../components/Ui/Icon/Icon'
import SearchInput from '../../components/Ui/SearchInput/SearchInput'
import StateNotice from '../../components/Ui/StateNotice/StateNotice'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatCurrency, formatNumber } from '../../utils/formatters'
import { getCategoryBreakdown, sumStockValue } from '../../utils/inventory'
import './CategoriesPage.css'

export default function CategoriesPage() {
  const { categories, products, loading, error, refresh } = useStock()
  const [search, setSearch] = useState('')

  const breakdown = useMemo(
    () => getCategoryBreakdown(products, categories),
    [products, categories],
  )

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return breakdown

    return breakdown.filter((category) => category.name.toLowerCase().includes(term))
  }, [breakdown, search])

  const totalValue = sumStockValue(products)

  useAssistantPageContext({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'categories',
    pageLabel: 'Categorias',
    path: '/categorias',
    recordIds: filteredCategories.map((category) => category.id),
    filters: { search },
  })

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        eyebrow="Catálogo"
        title="Categorias"
        description="Organize o catálogo em grupos e acompanhe a representação de cada um no estoque."
        actions={
          <Button
            iconLeft={<Icon name="plus" size={16} />}
            disabled
            title="Criar categoria (depende de rota no backend)"
          >
            Nova categoria
          </Button>
        }
      />

      <StateNotice loading={loading} error={error} onRetry={refresh} />

      <div className="alert alert-info d-flex gap-2 small mb-0" role="note">
        <Icon name="info" size={16} className="flex-shrink-0 mt-1" />
        <span>
          Criar, editar e excluir categoria estão desativados. Essas ações dependem de
          rotas que o backend ainda não tem. As categorias vêm do campo{' '}
          <strong>categoria</strong> dos produtos.
        </span>
      </div>

      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Buscar categoria..."
          label="Buscar categorias"
          className="categories-page__search"
        />
        <span className="small text-secondary">
          {filteredCategories.length} de {categories.length} categorias ·{' '}
          {formatCurrency(totalValue)} em estoque
        </span>
      </div>

      {filteredCategories.length === 0 ? (
        <div className="card">
          <EmptyState
            icon="tags"
            title="Nenhuma categoria encontrada"
            message="Ajuste a busca. As categorias vêm do campo categoria dos produtos cadastrados."
          />
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
          {filteredCategories.map((category) => {
            const share = totalValue > 0 ? (category.value / totalValue) * 100 : 0

            return (
              <div key={category.id} className="col">
                <article className={`card h-100 category-card category-card--${category.accent}`}>
                  <div className="card-body d-flex flex-column gap-2">
                    <header className="d-flex align-items-center justify-content-between">
                      <span className="category-card__mark d-inline-flex align-items-center justify-content-center rounded-3">
                        <Icon name="tags" size={17} />
                      </span>
                      <div className="d-flex gap-1">
                        <button
                          type="button"
                          className="sy-icon-btn"
                          disabled
                          aria-label={`Editar ${category.name} (indisponível: depende de rota no backend)`}
                          title="Editar categoria (depende de rota no backend)"
                        >
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          type="button"
                          className="sy-icon-btn sy-icon-btn--danger"
                          disabled
                          aria-label={`Excluir ${category.name} (indisponível: depende de rota no backend)`}
                          title="Excluir categoria (depende de rota no backend)"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </header>

                    <h3 className="h6 fw-bold mb-0">{category.name}</h3>

                    <div className="row g-0 text-center py-2 my-1 border-top border-bottom">
                      <div className="col">
                        <span className="category-card__stat-label">Produtos</span>
                        <strong className="d-block small">
                          {formatNumber(category.productCount)}
                        </strong>
                      </div>
                      <div className="col">
                        <span className="category-card__stat-label">Unidades</span>
                        <strong className="d-block small">{formatNumber(category.units)}</strong>
                      </div>
                      <div className="col">
                        <span className="category-card__stat-label">Valor</span>
                        <strong className="d-block small">
                          {formatCurrency(category.value)}
                        </strong>
                      </div>
                    </div>

                    <div className="d-grid gap-1">
                      <div className="progress category-card__share-bar">
                        <div
                          className="progress-bar"
                          style={{ width: `${Math.max(share, 2)}%` }}
                        />
                      </div>
                      <span className="category-card__share-label">
                        {share.toFixed(1)}% do valor total
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

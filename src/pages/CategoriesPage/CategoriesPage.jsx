import { useMemo, useState } from 'react'
import Button from '../../components/Ui/Button/Button'
import ConfirmDialog from '../../components/Ui/ConfirmDialog/ConfirmDialog'
import EmptyState from '../../components/Ui/EmptyState/EmptyState'
import Icon from '../../components/Ui/Icon/Icon'
import SearchInput from '../../components/Ui/SearchInput/SearchInput'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import CategoryFormModal from '../../components/Categories/CategoryFormModal/CategoryFormModal'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatCurrency, formatNumber } from '../../utils/formatters'
import { sumStockUnits, sumStockValue } from '../../utils/inventory'
import './CategoriesPage.css'

export default function CategoriesPage() {
  const { categories, products, addCategory, editCategory, removeCategory } = useStock()
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return categories

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(term) ||
        category.description.toLowerCase().includes(term),
    )
  }, [categories, search])

  const totalValue = sumStockValue(products)

  const summarize = (categoryId) => {
    const items = products.filter((product) => product.categoryId === categoryId)
    return {
      count: items.length,
      units: sumStockUnits(items),
      value: sumStockValue(items),
    }
  }

  const targetCount = deleteTarget
    ? products.filter((product) => product.categoryId === deleteTarget.id).length
    : 0

  useAssistantPageContext({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'categories',
    pageLabel: 'Categorias',
    path: '/categorias',
    recordIds: filteredCategories.map((category) => category.id),
    filters: { search },
  })

  const handleSave = (values) => {
    if (modal?.mode === 'edit') {
      editCategory(modal.category.id, values)
    } else {
      addCategory(values)
    }

    setModal(null)
  }

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        eyebrow="Catálogo"
        title="Categorias"
        description="Organize o catálogo em grupos e acompanhe a representação de cada um no estoque."
        actions={
          <Button
            iconLeft={<Icon name="plus" size={16} />}
            onClick={() => setModal({ mode: 'create' })}
          >
            Nova categoria
          </Button>
        }
      />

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
            message="Ajuste a busca ou crie uma nova categoria para o catálogo."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setModal({ mode: 'create' })}
              >
                Criar categoria
              </Button>
            }
          />
        </div>
      ) : (
        <div className="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
          {filteredCategories.map((category) => {
            const summary = summarize(category.id)
            const share = totalValue > 0 ? (summary.value / totalValue) * 100 : 0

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
                          onClick={() => setModal({ mode: 'edit', category })}
                          aria-label={`Editar ${category.name}`}
                        >
                          <Icon name="edit" size={15} />
                        </button>
                        <button
                          type="button"
                          className="sy-icon-btn sy-icon-btn--danger"
                          onClick={() => setDeleteTarget(category)}
                          aria-label={`Excluir ${category.name}`}
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </div>
                    </header>

                    <h3 className="h6 fw-bold mb-0">{category.name}</h3>
                    <p className="category-card__description small text-secondary mb-0">
                      {category.description}
                    </p>

                    <div className="row g-0 text-center py-2 my-1 border-top border-bottom">
                      <div className="col">
                        <span className="category-card__stat-label">Produtos</span>
                        <strong className="d-block small">{formatNumber(summary.count)}</strong>
                      </div>
                      <div className="col">
                        <span className="category-card__stat-label">Unidades</span>
                        <strong className="d-block small">{formatNumber(summary.units)}</strong>
                      </div>
                      <div className="col">
                        <span className="category-card__stat-label">Valor</span>
                        <strong className="d-block small">{formatCurrency(summary.value)}</strong>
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

      {modal ? (
        <CategoryFormModal
          key={modal.category?.id ?? 'new-category'}
          category={modal.mode === 'edit' ? modal.category : null}
          onClose={() => setModal(null)}
          onSubmit={handleSave}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Excluir categoria"
          description={
            targetCount > 0
              ? `"${deleteTarget.name}" possui ${targetCount} ${
                  targetCount === 1 ? 'produto vinculado' : 'produtos vinculados'
                }. Mova os produtos para outra categoria antes de excluir.`
              : `Tem certeza que deseja excluir "${deleteTarget.name}"?`
          }
          confirmLabel="Excluir categoria"
          tone="danger"
          icon="trash"
          confirmDisabled={targetCount > 0}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            removeCategory(deleteTarget.id)
            setDeleteTarget(null)
          }}
        />
      ) : null}
    </div>
  )
}

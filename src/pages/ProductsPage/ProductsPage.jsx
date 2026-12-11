import { useState } from 'react'
import Badge from '../../components/Ui/Badge/Badge'
import Button from '../../components/Ui/Button/Button'
import DataTable from '../../components/Ui/DataTable/DataTable'
import Icon from '../../components/Ui/Icon/Icon'
import Pagination from '../../components/Ui/Pagination/Pagination'
import Panel from '../../components/Ui/Panel/Panel'
import ProgressBar from '../../components/Ui/ProgressBar/ProgressBar'
import SearchInput from '../../components/Ui/SearchInput/SearchInput'
import StateNotice from '../../components/Ui/StateNotice/StateNotice'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import ProductFormModal from '../../components/Products/ProductFormModal/ProductFormModal'
import usePagedProducts from '../../hooks/usePagedProducts'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatCurrency } from '../../utils/formatters'
import {
  getProductCategories,
  getStockLevel,
  getStockStatus,
  getStockStatusMeta,
} from '../../utils/inventory'
import './ProductsPage.css'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todas as situações' },
  { value: 'out', label: 'Sem estoque' },
  { value: 'critical', label: 'Crítico' },
  { value: 'attention', label: 'Atenção' },
  { value: 'healthy', label: 'Saudável' },
]

export default function ProductsPage() {
  const { createProduct, updateProduct, deleteProduct, reloadProducts } = useStock()
  const paged = usePagedProducts()
  const categories = getProductCategories(paged.items)
  const loading = paged.loading
  const error = paged.error

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [status, setStatus] = useState('all')
  const [formModal, setFormModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const searchTerm = search.trim().toLowerCase()

  const visibleProducts = paged.items.filter((product) => {
    const name = String(product.nome ?? '').toLowerCase()
    const sku = String(product.SKU ?? '').toLowerCase()

    const matchesSearch = !searchTerm || name.includes(searchTerm) || sku.includes(searchTerm)
    const matchesCategory = category === 'all' || String(product.categoria ?? '') === category
    const matchesStatus = status === 'all' || getStockStatus(product) === status

    return matchesSearch && matchesCategory && matchesStatus
  })

  useAssistantPageContext({
    path: '/produtos',
    recordIds: visibleProducts.map((product) => product.id),
    filters: { search, category, status },
  })

  function openProductModal(nextModal) {
    setFormError('')
    setFormModal(nextModal)
  }

  function closeProductModal() {
    if (saving) return
    setFormModal(null)
    setFormError('')
  }

  async function saveProduct(values) {
    setSaving(true)
    setFormError('')

    try {
      if (formModal.mode === 'edit') {
        await updateProduct(formModal.product.id, values)
      } else {
        await createProduct(values)
      }

      await paged.reload()
      setFormModal(null)
    } catch (saveFailure) {
      setFormError(saveFailure?.message ?? 'Não foi possível salvar o produto.')
    } finally {
      setSaving(false)
    }
  }

  async function confirmDeleteProduct(product) {
    const confirmed = window.confirm(`Excluir o produto "${product.nome}" (${product.SKU})?`)
    if (!confirmed) return

    setDeletingId(product.id)
    setDeleteError('')

    try {
      await deleteProduct(product.id)
      await paged.reload()
    } catch (deleteFailure) {
      setDeleteError(deleteFailure?.message ?? 'Não foi possível excluir o produto.')
    } finally {
      setDeletingId(null)
    }
  }

  const columns = [
    {
      key: 'nome',
      header: 'Produto',
      render: (product) => (
        <div className="products-page__cell">
          <span className="products-page__name">{product.nome}</span>
          <span className="products-page__sku">{product.SKU}</span>
        </div>
      ),
    },
    {
      key: 'categoria',
      header: 'Categoria',
      render: (product) => product.categoria || '—',
    },
    {
      key: 'estoque',
      header: 'Estoque',
      render: (product) => (
        <div className="products-page__stock">
          <div className="d-flex align-items-baseline justify-content-between gap-2 small">
            <strong>
              {product.EstoqueAtual}{' '}
              <small className="text-secondary fw-normal">{product.unidade}</small>
            </strong>
            <span className="text-secondary">mín. {product.EstoqueMin}</span>
          </div>
          <ProgressBar
            value={getStockLevel(product)}
            tone={getStockStatusMeta(product).tone}
          />
        </div>
      ),
    },
    {
      key: 'preco',
      header: 'Preço de venda',
      align: 'right',
      render: (product) => (
        <div className="products-page__cell products-page__cell--right">
          <span className="products-page__price">{formatCurrency(product.PrecoVenda)}</span>
          <span className="products-page__sku">custo {formatCurrency(product.cstUnit)}</span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Situação',
      render: (product) => {
        const meta = getStockStatusMeta(product)
        return (
          <Badge tone={meta.tone} dot>
            {meta.label}
          </Badge>
        )
      },
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (product) => (
        <div className="d-flex justify-content-end gap-1">
          <button
            type="button"
            className="sy-icon-btn"
            onClick={() => openProductModal({ mode: 'edit', product })}
            aria-label={`Editar ${product.nome}`}
            title="Editar produto"
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            type="button"
            className="sy-icon-btn sy-icon-btn--danger"
            onClick={() => confirmDeleteProduct(product)}
            disabled={deletingId !== null}
            aria-label={`Excluir ${product.nome}`}
            title={deletingId === product.id ? 'Excluindo...' : 'Excluir produto'}
          >
            <Icon name="trash" size={15} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        eyebrow="Catálogo"
        title="Produtos"
        description="Cadastre, consulte e atualize os itens monitorados pelo estoque."
        actions={
          <Button
            iconLeft={<Icon name="plus" size={16} />}
            onClick={() => openProductModal({ mode: 'create' })}
            disabled={loading}
          >
            Novo produto
          </Button>
        }
      />

      <StateNotice
        loading={loading}
        error={error}
        onRetry={() => {
          reloadProducts()
          paged.reload()
        }}
      />

      {deleteError ? (
        <div className="alert alert-danger d-flex gap-2 small mb-0" role="alert">
          <Icon name="info" size={16} className="flex-shrink-0 mt-1" />
          <span>{deleteError}</span>
        </div>
      ) : null}

      <Panel flush>
        <div className="d-flex flex-wrap align-items-center gap-2 p-3 border-bottom">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar por nome ou SKU..."
            label="Buscar produtos"
          />

          <select
            className="form-select w-auto"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filtrar por categoria"
          >
            <option value="all">Todas as categorias</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            className="form-select w-auto"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            aria-label="Filtrar por situação"
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

        </div>

        <Pagination
          className="border-bottom"
          page={paged.page}
          pageSize={paged.pageSize}
          hasMore={paged.hasMore}
          totalPages={paged.totalPages}
          itemCount={paged.items.length}
          visibleCount={visibleProducts.length}
          loading={loading}
          onPageChange={paged.goToPage}
          onPageSizeChange={paged.changePageSize}
        />

        <DataTable
          columns={columns}
          rows={visibleProducts}
          emptyTitle="Nenhum produto encontrado"
          emptyMessage="Ajuste os filtros ou cadastre um novo produto."
        />

      </Panel>

      {formModal ? (
        <ProductFormModal
          key={formModal.product?.id ?? 'new-product'}
          product={formModal.mode === 'edit' ? formModal.product : null}
          categories={categories}
          onClose={closeProductModal}
          onSubmit={saveProduct}
          saving={saving}
          submitError={formError}
        />
      ) : null}
    </div>
  )
}

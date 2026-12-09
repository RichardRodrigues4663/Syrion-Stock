import { useMemo, useState } from 'react'
import Badge from '../../components/Ui/Badge/Badge'
import Button from '../../components/Ui/Button/Button'
import DataTable from '../../components/Ui/DataTable/DataTable'
import Icon from '../../components/Ui/Icon/Icon'
import Panel from '../../components/Ui/Panel/Panel'
import ProgressBar from '../../components/Ui/ProgressBar/ProgressBar'
import SearchInput from '../../components/Ui/SearchInput/SearchInput'
import StateNotice from '../../components/Ui/StateNotice/StateNotice'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import ProductFormModal from '../../components/Products/ProductFormModal/ProductFormModal'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatCurrency } from '../../utils/formatters'
import { getStockLevel, getStockStatus, getStockStatusMeta } from '../../utils/inventory'
import './ProductsPage.css'

const STATUS_OPTIONS = [
  { value: 'all', label: 'Todas as situações' },
  { value: 'out', label: 'Sem estoque' },
  { value: 'critical', label: 'Crítico' },
  { value: 'attention', label: 'Atenção' },
  { value: 'healthy', label: 'Saudável' },
]

const STOCK_TONE = {
  out: 'danger',
  critical: 'danger',
  attention: 'warning',
  healthy: 'success',
}

export default function ProductsPage() {
  const { products, categories, addProduct, editProduct, removeProduct, loading, error, refresh } =
    useStock()
  const [search, setSearch] = useState('')
  const [categoria, setCategoria] = useState('all')
  const [status, setStatus] = useState('all')
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesTerm =
        !term ||
        String(product.nome ?? '').toLowerCase().includes(term) ||
        String(product.SKU ?? '').toLowerCase().includes(term)
      const matchesCategoria =
        categoria === 'all' || String(product.categoria ?? '') === categoria
      const matchesStatus = status === 'all' || getStockStatus(product) === status

      return matchesTerm && matchesCategoria && matchesStatus
    })
  }, [products, search, categoria, status])

  useAssistantPageContext({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'products',
    pageLabel: 'Produtos',
    path: '/produtos',
    recordIds: filteredProducts.map((product) => product.id),
    filters: { search, categoria, status },
  })

  const openModal = (nextModal) => {
    setSaveError('')
    setModal(nextModal)
  }

  const closeModal = () => {
    if (saving) return
    setModal(null)
    setSaveError('')
  }

  const handleSave = async (values) => {
    setSaving(true)
    setSaveError('')

    try {
      if (modal?.mode === 'edit') {
        await editProduct(modal.product.id, values)
      } else {
        await addProduct(values)
      }

      setModal(null)
    } catch (saveFailure) {
      setSaveError(saveFailure?.message ?? 'Não foi possível salvar o produto.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (product) => {
    const confirmed = window.confirm(`Excluir o produto "${product.nome}" (${product.SKU})?`)
    if (!confirmed) return

    setDeletingId(product.id)
    setDeleteError('')

    try {
      await removeProduct(product.id)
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
            tone={STOCK_TONE[getStockStatus(product)]}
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
            onClick={() => openModal({ mode: 'edit', product })}
            aria-label={`Editar ${product.nome}`}
            title="Editar produto"
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            type="button"
            className="sy-icon-btn sy-icon-btn--danger"
            onClick={() => handleDelete(product)}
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
            onClick={() => openModal({ mode: 'create' })}
            disabled={loading}
          >
            Novo produto
          </Button>
        }
      />

      <StateNotice loading={loading} error={error} onRetry={refresh} />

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
            value={categoria}
            onChange={(event) => setCategoria(event.target.value)}
            aria-label="Filtrar por categoria"
          >
            <option value="all">Todas as categorias</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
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

          <span className="ms-auto small text-secondary text-nowrap">
            {filteredProducts.length} de {products.length} produtos
          </span>
        </div>

        <DataTable
          columns={columns}
          rows={filteredProducts}
          emptyTitle="Nenhum produto encontrado"
          emptyMessage="Ajuste os filtros ou cadastre um novo produto."
        />
      </Panel>

      {modal ? (
        <ProductFormModal
          key={modal.product?.id ?? 'new-product'}
          product={modal.mode === 'edit' ? modal.product : null}
          categories={categories}
          onClose={closeModal}
          onSubmit={handleSave}
          saving={saving}
          submitError={saveError}
        />
      ) : null}
    </div>
  )
}

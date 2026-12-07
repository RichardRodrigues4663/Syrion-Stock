import { useMemo, useState } from 'react'
import Badge from '../../components/Ui/Badge/Badge'
import Button from '../../components/Ui/Button/Button'
import DataTable from '../../components/Ui/DataTable/DataTable'
import Icon from '../../components/Ui/Icon/Icon'
import Panel from '../../components/Ui/Panel/Panel'
import ProgressBar from '../../components/Ui/ProgressBar/ProgressBar'
import SearchInput from '../../components/Ui/SearchInput/SearchInput'
import ConfirmDialog from '../../components/Ui/ConfirmDialog/ConfirmDialog'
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
  const { products, categories, addProduct, editProduct, removeProduct } = useStock()
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [status, setStatus] = useState('all')
  const [modal, setModal] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term)
      const matchesCategory = categoryId === 'all' || product.categoryId === categoryId
      const matchesStatus = status === 'all' || getStockStatus(product) === status

      return matchesTerm && matchesCategory && matchesStatus
    })
  }, [products, search, categoryId, status])

  useAssistantPageContext({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'products',
    pageLabel: 'Produtos',
    path: '/produtos',
    recordIds: filteredProducts.map((product) => product.id),
    filters: { search, categoryId, status },
  })

  const handleSave = (values) => {
    if (modal?.mode === 'edit') {
      editProduct(modal.product.id, values)
    } else {
      addProduct(values)
    }

    setModal(null)
  }

  const columns = [
    {
      key: 'name',
      header: 'Produto',
      render: (product) => (
        <div className="products-page__cell">
          <span className="products-page__name">{product.name}</span>
          <span className="products-page__sku">{product.sku}</span>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Categoria',
      render: (product) =>
        categories.find((category) => category.id === product.categoryId)?.name ?? '—',
    },
    {
      key: 'stock',
      header: 'Estoque',
      render: (product) => (
        <div className="products-page__stock">
          <div className="d-flex align-items-baseline justify-content-between gap-2 small">
            <strong>
              {product.stock} <small className="text-secondary fw-normal">{product.unit}</small>
            </strong>
            <span className="text-secondary">mín. {product.minStock}</span>
          </div>
          <ProgressBar
            value={getStockLevel(product)}
            tone={STOCK_TONE[getStockStatus(product)]}
          />
        </div>
      ),
    },
    {
      key: 'price',
      header: 'Preço de venda',
      align: 'right',
      render: (product) => (
        <div className="products-page__cell products-page__cell--right">
          <span className="products-page__price">{formatCurrency(product.salePrice)}</span>
          <span className="products-page__sku">
            custo {formatCurrency(product.costPrice)}
          </span>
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
            onClick={() => setModal({ mode: 'edit', product })}
            aria-label={`Editar ${product.name}`}
            title="Editar produto"
          >
            <Icon name="edit" size={15} />
          </button>
          <button
            type="button"
            className="sy-icon-btn sy-icon-btn--danger"
            onClick={() => setDeleteTarget(product)}
            aria-label={`Excluir ${product.name}`}
            title="Excluir produto"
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
          <Button iconLeft={<Icon name="plus" size={16} />} onClick={() => setModal({ mode: 'create' })}>
            Novo produto
          </Button>
        }
      />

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
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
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
          onClose={() => setModal(null)}
          onSubmit={handleSave}
        />
      ) : null}

      {deleteTarget ? (
        <ConfirmDialog
          title="Excluir produto"
          description={`Tem certeza que deseja excluir "${deleteTarget.name}"? O histórico de movimentações será preservado.`}
          confirmLabel="Excluir produto"
          tone="danger"
          icon="trash"
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => {
            removeProduct(deleteTarget.id)
            setDeleteTarget(null)
          }}
        />
      ) : null}
    </div>
  )
}

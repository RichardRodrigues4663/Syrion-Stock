import { useState } from 'react'
import Badge from '../../components/Ui/Badge/Badge'
import Button from '../../components/Ui/Button/Button'
import ConfirmDialog from '../../components/Ui/ConfirmDialog/ConfirmDialog'
import DataTable from '../../components/Ui/DataTable/DataTable'
import Icon from '../../components/Ui/Icon/Icon'
import Panel from '../../components/Ui/Panel/Panel'
import ProgressBar from '../../components/Ui/ProgressBar/ProgressBar'
import StatCard from '../../components/Ui/StatCard/StatCard'
import StateNotice from '../../components/Ui/StateNotice/StateNotice'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import ReplenishmentSummary from '../../components/Replenishment/ReplenishmentSummary/ReplenishmentSummary'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatCurrency, formatNumber } from '../../utils/formatters'
import {
  getLowStockProducts,
  getReorderCost,
  getReplenishmentPriority,
  getStockLevel,
  getSuggestedQuantity,
  REPLENISHMENT_PRIORITY_META,
} from '../../utils/inventory'
import './ReplenishmentPage.css'

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'Todas as prioridades' },
  { value: 'critical', label: 'Crítico' },
  { value: 'high', label: 'Alto' },
]

function createRequestProtocol(date) {
  const sequence = Math.floor(1000 + Math.random() * 9000)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `REP-${date.getFullYear()}${month}-${sequence}`
}

export default function ReplenishmentPage() {
  const { products, loading, error, reloadProducts } = useStock()
  const [priority, setPriority] = useState('all')
  const [selectedIds, setSelectedIds] = useState([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [request, setRequest] = useState(null)

  const lowStockProducts = getLowStockProducts(products)
  const criticalProducts = lowStockProducts.filter(
    (product) => getReplenishmentPriority(product) === 'critical',
  )

  let visibleProducts = lowStockProducts

  if (priority !== 'all') {
    visibleProducts = lowStockProducts.filter(
      (product) => getReplenishmentPriority(product) === priority,
    )
  }

  const selectedProducts = lowStockProducts.filter((product) =>
    selectedIds.includes(product.id),
  )

  const estimatedTotal = lowStockProducts.reduce(
    (total, product) => total + getReorderCost(product),
    0,
  )

  const selectedTotal = selectedProducts.reduce(
    (total, product) => total + getReorderCost(product),
    0,
  )

  const allVisibleSelected =
    visibleProducts.length > 0 &&
    visibleProducts.every((product) => selectedIds.includes(product.id))

  function toggleProduct(productId) {
    if (selectedIds.includes(productId)) {
      setSelectedIds((current) => current.filter((id) => id !== productId))
      return
    }

    setSelectedIds((current) => [...current, productId])
  }

  function toggleAll() {
    if (allVisibleSelected) {
      const visibleIds = visibleProducts.map((product) => product.id)
      setSelectedIds((current) => current.filter((id) => !visibleIds.includes(id)))
      return
    }

    const newIds = visibleProducts
      .map((product) => product.id)
      .filter((id) => !selectedIds.includes(id))

    setSelectedIds((current) => [...current, ...newIds])
  }

  function registerRequest() {
    const now = new Date()

    setRequest({
      protocol: createRequestProtocol(now),
      items: selectedProducts.length,
      total: selectedTotal,
      createdAt: now.toISOString(),
    })
    setSelectedIds([])
    setConfirmOpen(false)
  }

  useAssistantPageContext({
    path: '/reposicao',
    recordIds: lowStockProducts.map((product) => product.id),
    filters: { priority, selectedCount: selectedProducts.length },
  })

  const columns = [
    {
      key: 'select',
      header: '',
      width: 44,
      render: (product) => (
        <input
          type="checkbox"
          className="form-check-input"
          checked={selectedIds.includes(product.id)}
          onChange={() => toggleProduct(product.id)}
          aria-label={`Selecionar ${product.nome}`}
        />
      ),
    },
    {
      key: 'nome',
      header: 'Produto',
      render: (product) => (
        <div className="replenishment-page__cell">
          <span className="replenishment-page__name">{product.nome}</span>
          <span className="replenishment-page__sku">{product.SKU}</span>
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
      header: 'Cobertura',
      render: (product) => {
        let tone = 'warning'

        if (Number(product.EstoqueAtual) <= 0) {
          tone = 'danger'
        }

        return (
          <div className="replenishment-page__coverage">
            <span>
              {product.EstoqueAtual} / {product.EstoqueMin} {product.unidade}
            </span>
            <ProgressBar value={getStockLevel(product)} tone={tone} />
          </div>
        )
      },
    },
    {
      key: 'sugestao',
      header: 'Sugestão',
      align: 'right',
      render: (product) => (
        <div className="replenishment-page__cell replenishment-page__cell--right">
          <span className="replenishment-page__suggestion">
            {getSuggestedQuantity(product)} {product.unidade}
          </span>
          <span className="replenishment-page__sku">
            {formatCurrency(getReorderCost(product))}
          </span>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Prioridade',
      render: (product) => {
        const meta = REPLENISHMENT_PRIORITY_META[getReplenishmentPriority(product)]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
  ]

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        eyebrow="Operação"
        title="Central de reposição"
        description="Identifique itens abaixo do mínimo, monte o pedido e acompanhe o investimento estimado."
      />

      <StateNotice loading={loading} error={error} onRetry={reloadProducts} />

      <section className="row g-3" aria-label="Indicadores de reposição">
        <div className="col-12 col-md-4">
          <StatCard
            label="Itens para repor"
            value={formatNumber(lowStockProducts.length)}
            hint="Abaixo do estoque mínimo"
            icon="alert"
            tone="warning"
          />
        </div>
        <div className="col-12 col-md-4">
          <StatCard
            label="Prioridade crítica"
            value={formatNumber(criticalProducts.length)}
            hint="Sem estoque ou abaixo de 50% do mínimo"
            icon="shield"
            tone="danger"
          />
        </div>
        <div className="col-12 col-md-4">
          <StatCard
            label="Investimento estimado"
            value={formatCurrency(estimatedTotal)}
            hint="Considerando a sugestão de compra"
            icon="layers"
            tone="brand"
          />
        </div>
      </section>

      <div className="row g-3 align-items-start">
        <div className="col-12 col-lg-8">
          <Panel
            flush
            title="Produtos que precisam de reposição"
            subtitle={`${visibleProducts.length} ${
              visibleProducts.length === 1 ? 'item exibido' : 'itens exibidos'
            } · selecione para montar o pedido`}
            actions={
              <div className="d-flex flex-wrap align-items-center gap-2">
                <select
                  className="form-select form-select-sm w-auto"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                  aria-label="Filtrar por prioridade"
                >
                  {PRIORITY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={toggleAll}
                  disabled={visibleProducts.length === 0}
                >
                  {allVisibleSelected ? 'Limpar seleção' : 'Selecionar todos'}
                </Button>
              </div>
            }
          >
            <DataTable
              compact
              columns={columns}
              rows={visibleProducts}
              emptyTitle="Nenhum produto precisa de reposição"
              emptyMessage="O estoque está acima do ponto mínimo para os filtros selecionados."
              emptyIcon="check"
            />
          </Panel>
        </div>

        <div className="col-12 col-lg-4">
          <ReplenishmentSummary
            selectedProducts={selectedProducts}
            onGenerate={() => setConfirmOpen(true)}
            request={request}
          />
        </div>
      </div>

      {confirmOpen ? (
        <ConfirmDialog
          title="Gerar solicitação de reposição"
          description={`Confirmar um pedido com ${selectedProducts.length} ${
            selectedProducts.length === 1 ? 'item' : 'itens'
          } e investimento estimado de ${formatCurrency(selectedTotal)}?`}
          confirmLabel="Confirmar solicitação"
          icon="layers"
          onCancel={() => setConfirmOpen(false)}
          onConfirm={registerRequest}
        >
          <div className="alert alert-info d-flex gap-2 small mb-0 mt-3">
            <Icon name="info" size={16} className="flex-shrink-0 mt-1" />
            <span>
              O protocolo é gerado apenas nesta tela. O backend ainda não possui rota de
              solicitação de compra, então nada é gravado no banco.
            </span>
          </div>
        </ConfirmDialog>
      ) : null}
    </div>
  )
}

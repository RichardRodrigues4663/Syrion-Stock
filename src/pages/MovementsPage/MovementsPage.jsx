import { useMemo, useState } from 'react'
import Badge from '../../components/Ui/Badge/Badge'
import Button from '../../components/Ui/Button/Button'
import DataTable from '../../components/Ui/DataTable/DataTable'
import Icon from '../../components/Ui/Icon/Icon'
import Panel from '../../components/Ui/Panel/Panel'
import SearchInput from '../../components/Ui/SearchInput/SearchInput'
import StateNotice from '../../components/Ui/StateNotice/StateNotice'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import MovementFormModal from '../../components/Movements/MovementFormModal/MovementFormModal'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatDateTime, formatNumber } from '../../utils/formatters'
import {
  getMovementTotals,
  MOVEMENT_TYPE_META,
  sortMovements,
} from '../../utils/inventory'
import './MovementsPage.css'

const TYPE_FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'entrada', label: 'Entradas' },
  { value: 'saida', label: 'Saídas' },
  { value: 'ajuste', label: 'Ajustes' },
]

const SUMMARY = [
  { key: 'entries', label: 'Entradas no mês', icon: 'arrowDown', tone: 'success' },
  { key: 'exits', label: 'Saídas no mês', icon: 'arrowUp', tone: 'danger' },
  { key: 'adjustments', label: 'Ajustes no mês', icon: 'refresh', tone: 'info' },
]

export default function MovementsPage() {
  const { movements, products, registerMovement, loading, error, refresh } = useStock()
  const [type, setType] = useState('all')
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)

  const totals = useMemo(() => getMovementTotals(movements), [movements])
  const sorted = useMemo(() => sortMovements(movements), [movements])

  const counts = useMemo(
    () => ({
      all: movements.length,
      entrada: movements.filter((movement) => movement.type === 'entrada').length,
      saida: movements.filter((movement) => movement.type === 'saida').length,
      ajuste: movements.filter((movement) => movement.type === 'ajuste').length,
    }),
    [movements],
  )

  const filteredMovements = useMemo(() => {
    const term = search.trim().toLowerCase()

    return sorted.filter((movement) => {
      const product = products.find(
        (item) => String(item.id) === String(movement.productId),
      )
      const matchesType = type === 'all' || movement.type === type
      const matchesTerm =
        !term ||
        String(product?.nome ?? '').toLowerCase().includes(term) ||
        String(product?.SKU ?? '').toLowerCase().includes(term) ||
        movement.reason.toLowerCase().includes(term)

      return matchesType && matchesTerm
    })
  }, [sorted, products, type, search])

  useAssistantPageContext({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'movements',
    pageLabel: 'Movimentações',
    path: '/movimentacoes',
    recordIds: filteredMovements.slice(0, 10).map((movement) => movement.id),
    filters: { type, search },
  })

  const columns = [
    {
      key: 'date',
      header: 'Data',
      render: (movement) => (
        <span className="small text-secondary text-nowrap">
          {formatDateTime(movement.createdAt)}
        </span>
      ),
    },
    {
      key: 'produto',
      header: 'Produto',
      render: (movement) => {
        const product = products.find(
          (item) => String(item.id) === String(movement.productId),
        )
        return (
          <div className="movements-page__cell">
            <span className="movements-page__name">{product?.nome ?? 'Produto removido'}</span>
            <span className="movements-page__sku">{product?.SKU ?? '—'}</span>
          </div>
        )
      },
    },
    {
      key: 'type',
      header: 'Tipo',
      render: (movement) => {
        const meta = MOVEMENT_TYPE_META[movement.type] ?? MOVEMENT_TYPE_META.ajuste
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
    {
      key: 'quantity',
      header: 'Quantidade',
      align: 'right',
      render: (movement) => {
        const meta = MOVEMENT_TYPE_META[movement.type] ?? MOVEMENT_TYPE_META.ajuste
        return (
          <span className={`movements-page__quantity movements-page__quantity--${meta.tone}`}>
            {movement.quantity > 0 ? '+' : ''}
            {formatNumber(movement.quantity)}
          </span>
        )
      },
    },
    {
      key: 'reason',
      header: 'Motivo',
      render: (movement) => <span className="small text-secondary">{movement.reason}</span>,
    },
    {
      key: 'user',
      header: 'Usuário',
      render: (movement) => (
        <span className="small text-secondary text-nowrap">{movement.user}</span>
      ),
    },
  ]

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        eyebrow="Operação"
        title="Movimentações"
        description="Registre entradas, saídas e ajustes com rastreabilidade de usuário e motivo."
        actions={
          <Button
            iconLeft={<Icon name="plus" size={16} />}
            onClick={() => setModalOpen(true)}
            disabled={loading || products.length === 0}
          >
            Registrar movimentação
          </Button>
        }
      />

      <StateNotice loading={loading} error={error} onRetry={refresh} />

      <div className="alert alert-warning d-flex gap-2 small mb-0" role="note">
        <Icon name="alert" size={16} className="flex-shrink-0 mt-1" />
        <span>
          O backend ainda não oferece rotas de movimentação. O histórico abaixo existe
          apenas nesta sessão e o estoque do banco não é alterado. O saldo definitivo
          deve ser atualizado pelo backend.
        </span>
      </div>

      <section className="row g-3" aria-label="Resumo do mês">
        {SUMMARY.map((item) => (
          <div key={item.key} className="col-12 col-md-4">
            <div className="card h-100">
              <div className="card-body d-flex align-items-center gap-3 py-3">
                <span
                  className={`movements-page__summary-icon rounded-3 d-inline-flex align-items-center justify-content-center flex-shrink-0 bg-${item.tone}-subtle text-${item.tone}`}
                >
                  <Icon name={item.icon} size={16} />
                </span>
                <div>
                  <span className="small text-secondary">{item.label}</span>
                  <strong className="d-block fs-5 fw-bold lh-sm">
                    {formatNumber(totals[item.key])}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      <Panel flush>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 border-bottom">
          <div
            className="nav nav-pills gap-1 p-1 rounded-3 bg-body-tertiary border"
            role="group"
            aria-label="Filtrar por tipo"
          >
            {TYPE_FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                className={`nav-link px-2 py-1${type === filter.value ? ' active' : ''}`}
                onClick={() => setType(filter.value)}
              >
                {filter.label}
                <span className="badge rounded-pill bg-secondary-subtle text-secondary-emphasis ms-1">
                  {counts[filter.value]}
                </span>
              </button>
            ))}
          </div>

          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Buscar produto ou motivo..."
            label="Buscar movimentações"
          />
        </div>

        <DataTable
          columns={columns}
          rows={filteredMovements}
          emptyTitle="Nenhuma movimentação encontrada"
          emptyMessage="Ajuste os filtros ou registre uma nova movimentação."
          emptyIcon="transfer"
        />
      </Panel>

      {modalOpen ? (
        <MovementFormModal
          products={products}
          onClose={() => setModalOpen(false)}
          onSubmit={(values) => {
            const result = registerMovement(values)
            if (result.ok) setModalOpen(false)
            return result
          }}
        />
      ) : null}
    </div>
  )
}

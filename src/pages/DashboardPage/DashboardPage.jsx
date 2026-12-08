import { useMemo } from 'react'
import { Link } from 'react-router'
import Icon from '../../components/Ui/Icon/Icon'
import Panel from '../../components/Ui/Panel/Panel'
import StatCard from '../../components/Ui/StatCard/StatCard'
import StateNotice from '../../components/Ui/StateNotice/StateNotice'
import PageHeader from '../../components/Layout/PageHeader/PageHeader'
import LowStockTable from '../../components/Dashboard/LowStockTable/LowStockTable'
import MovementTrendChart from '../../components/Dashboard/MovementTrendChart/MovementTrendChart'
import RecentMovements from '../../components/Dashboard/RecentMovements/RecentMovements'
import StockByCategoryChart from '../../components/Dashboard/StockByCategoryChart/StockByCategoryChart'
import useStock from '../../hooks/useStock'
import useAssistantPageContext from '../../features/assistant/hooks/useAssistantPageContext'
import { formatCurrency, formatNumber } from '../../utils/formatters'
import {
  getCategoryBreakdown,
  getLowStockProducts,
  getMovementTotals,
  getMovementTrend,
  sortMovements,
  sumStockUnits,
  sumStockValue,
} from '../../utils/inventory'

export default function DashboardPage() {
  const { products, categories, movements, loading, error, refresh } = useStock()

  const lowStock = useMemo(() => getLowStockProducts(products), [products])
  const breakdown = useMemo(
    () => getCategoryBreakdown(products, categories),
    [products, categories],
  )
  const trend = useMemo(() => getMovementTrend(movements, 6), [movements])
  const totals = useMemo(() => getMovementTotals(movements), [movements])
  const recent = useMemo(() => sortMovements(movements).slice(0, 6), [movements])

  const totalValue = sumStockValue(products)
  const totalUnits = sumStockUnits(products)

  useAssistantPageContext({
    module: 'stock',
    moduleLabel: 'SYRION Stock',
    page: 'dashboard',
    pageLabel: 'Dashboard',
    path: '/',
    recordIds: lowStock.slice(0, 8).map((product) => product.id),
    filters: { lowStockCount: lowStock.length },
  })

  return (
    <div className="d-flex flex-column gap-4">
      <PageHeader
        eyebrow="Gestão de estoque"
        title="Visão geral do inventário"
        description="Acompanhe valor, cobertura e prioridades de reposição em um único painel."
        actions={
          <>
            <Link to="/reposicao" className="btn btn-outline-secondary">
              <Icon name="alert" size={16} />
              Central de reposição
            </Link>
            <Link to="/movimentacoes" className="btn btn-primary">
              <Icon name="plus" size={16} />
              Registrar movimentação
            </Link>
          </>
        }
      />

      <StateNotice loading={loading} error={error} onRetry={refresh} />

      <section className="row g-3" aria-label="Indicadores do estoque">
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="Valor em estoque"
            value={formatCurrency(totalValue)}
            hint={`${formatNumber(totalUnits)} unidades armazenadas`}
            icon="layers"
            tone="brand"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="Produtos ativos"
            value={formatNumber(products.length)}
            hint={`${categories.length} categorias no cadastro`}
            icon="box"
            tone="violet"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="Abaixo do mínimo"
            value={formatNumber(lowStock.length)}
            hint={lowStock.length > 0 ? 'Requer ação de reposição' : 'Estoque saudável'}
            icon="alert"
            tone="warning"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-3">
          <StatCard
            label="Saídas no mês"
            value={formatNumber(totals.exits)}
            hint={`${formatNumber(totals.entries)} entradas no período`}
            icon="transfer"
            tone="success"
          />
        </div>
      </section>

      <section className="row g-3">
        <div className="col-12 col-xl-8">
          <Panel
            className="h-100"
            title="Fluxo de estoque"
            subtitle="Entradas e saídas nos últimos seis meses"
          >
            <MovementTrendChart trend={trend} />
          </Panel>
        </div>

        <div className="col-12 col-xl-4">
          <Panel className="h-100" title="Distribuição por categoria" subtitle="Valor de custo por categoria">
            <StockByCategoryChart data={breakdown} />
          </Panel>
        </div>
      </section>

      <section className="row g-3 align-items-start">
        <div className="col-12 col-xl-8">
          <Panel
            title="Reposição prioritária"
            subtitle="Produtos abaixo do estoque mínimo"
            actions={
              <Link to="/reposicao" className="btn btn-ghost btn-sm">
                Ver todos
                <Icon name="arrowRight" size={14} />
              </Link>
            }
            flush
          >
            <LowStockTable products={lowStock.slice(0, 5)} />
          </Panel>
        </div>

        <div className="col-12 col-xl-4">
          <Panel
            title="Atividade recente"
            subtitle="Movimentações registradas nesta sessão"
            actions={
              <Link to="/movimentacoes" className="btn btn-ghost btn-sm">
                Histórico
                <Icon name="arrowRight" size={14} />
              </Link>
            }
            flush
          >
            <RecentMovements movements={recent} products={products} />
          </Panel>
        </div>
      </section>
    </div>
  )
}

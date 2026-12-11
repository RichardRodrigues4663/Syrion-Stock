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
import useDashboard from '../../hooks/useDashboard'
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
  const { products, categories, movements, loading, error, reloadProducts } = useStock()
  const {
    data: dashboard,
    usingFallback,
    loading: dashboardLoading,
    reload: reloadDashboard,
  } = useDashboard()

  // Enquanto o banco soma o catálogo inteiro, a tela mostra um aviso de carga.
  // Sem isso, os números da primeira página apareciam como se fossem o total.
  const waitingDashboard = dashboardLoading && !dashboard

  // A rota /dashboard manda os totais do catálogo inteiro. Sem ela, a tela
  // usa a primeira página de produtos, como antes.
  const lowStockProducts = dashboard?.reposicao ?? getLowStockProducts(products)
  const categoryBreakdown = dashboard?.categorias ?? getCategoryBreakdown(products, categories)
  const movementTrend = dashboard?.tendencia ?? getMovementTrend(movements, 6)
  const monthTotals = dashboard?.mes ?? getMovementTotals(movements)
  const recentMovements = (dashboard?.movimentacoes ?? sortMovements(movements)).slice(0, 6)
  const totalValue = dashboard?.estoque.valorTotal ?? sumStockValue(products)
  const totalUnits = dashboard?.estoque.unidadesTotais ?? sumStockUnits(products)
  const totalProducts = dashboard?.estoque.totalProdutos ?? products.length
  const totalCategories = dashboard?.estoque.totalCategorias ?? categories.length
  const belowMinimum = dashboard?.estoque.abaixoMinimo ?? lowStockProducts.length

  useAssistantPageContext({
    path: '/',
    recordIds: lowStockProducts.slice(0, 8).map((product) => product.id),
    filters: { lowStockCount: lowStockProducts.length },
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

      <StateNotice
        loading={loading && !waitingDashboard}
        error={error}
        onRetry={() => {
          reloadProducts()
          reloadDashboard()
        }}
      />

      {waitingDashboard ? (
        <StateNotice
          loading
          loadingMessage="Carregando os totais do catálogo completo. Isso pode levar alguns segundos."
        />
      ) : (
        <>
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
                value={formatNumber(totalProducts)}
                hint={`${formatNumber(totalCategories)} categorias no cadastro`}
                icon="box"
                tone="violet"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                label="Abaixo do mínimo"
                value={formatNumber(belowMinimum)}
                hint={belowMinimum > 0 ? 'Requer ação de reposição' : 'Estoque saudável'}
                icon="alert"
                tone="warning"
              />
            </div>
            <div className="col-12 col-sm-6 col-xl-3">
              <StatCard
                label="Saídas no mês"
                value={formatNumber(monthTotals.exits)}
                hint={`${formatNumber(monthTotals.entries)} entradas no período`}
                icon="transfer"
                tone="success"
              />
            </div>
          </section>

          {usingFallback ? (
            <p className="small text-secondary mb-0">
              Os indicadores usam os {products.length} primeiros produtos da consulta. A rota
              /dashboard ainda não respondeu, então os totais do catálogo completo não aparecem.
            </p>
          ) : null}

          <section className="row g-3">
            <div className="col-12 col-xl-8">
              <Panel
                className="h-100"
                title="Fluxo de estoque"
                subtitle="Entradas e saídas nos últimos seis meses"
              >
                <MovementTrendChart trend={movementTrend} />
              </Panel>
            </div>

            <div className="col-12 col-xl-4">
              <Panel
                className="h-100"
                title="Distribuição por categoria"
                subtitle="Valor de custo por categoria"
              >
                <StockByCategoryChart data={categoryBreakdown} />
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
                <LowStockTable products={lowStockProducts.slice(0, 5)} />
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
                <RecentMovements movements={recentMovements} products={products} />
              </Panel>
            </div>
          </section>
        </>
      )}
    </div>
  )
}

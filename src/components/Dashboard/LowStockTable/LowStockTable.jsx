import { Link } from 'react-router'
import Badge from '../../Ui/Badge/Badge'
import DataTable from '../../Ui/DataTable/DataTable'
import { getStockStatusMeta } from '../../../utils/inventory'
import './LowStockTable.css'

export default function LowStockTable({ products }) {
  const columns = [
    {
      key: 'nome',
      header: 'Produto',
      render: (product) => (
        <div className="low-stock-table__product">
          <span className="low-stock-table__name">{product.nome}</span>
          <span className="low-stock-table__sku">{product.SKU}</span>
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
      align: 'right',
      render: (product) => (
        <span className="low-stock-table__stock">
          {product.EstoqueAtual} <small>{product.unidade}</small>
          <span className="low-stock-table__minimum">mín. {product.EstoqueMin}</span>
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Situação',
      align: 'right',
      render: (product) => {
        const meta = getStockStatusMeta(product)
        return <Badge tone={meta.tone} dot>{meta.label}</Badge>
      },
    },
  ]

  return (
    <div className="low-stock-table">
      <DataTable
        compact
        columns={columns}
        rows={products}
        emptyTitle="Nenhum item abaixo do mínimo"
        emptyMessage="Todos os produtos estão com estoque saudável."
        emptyIcon="check"
      />
      <div className="low-stock-table__footer">
        <Link to="/reposicao" className="low-stock-table__link">
          Abrir central de reposição
        </Link>
      </div>
    </div>
  )
}

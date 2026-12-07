import Button from '../../Ui/Button/Button'
import Icon from '../../Ui/Icon/Icon'
import { formatCurrency, formatNumber } from '../../../utils/formatters'
import { getReorderCost, getSuggestedQuantity } from '../../../utils/inventory'
import './ReplenishmentSummary.css'

export default function ReplenishmentSummary({ selectedProducts, onGenerate, request }) {
  const units = selectedProducts.reduce(
    (total, product) => total + getSuggestedQuantity(product),
    0,
  )
  const cost = selectedProducts.reduce(
    (total, product) => total + getReorderCost(product),
    0,
  )

  return (
    <aside className="replenishment-summary">
      <div className="replenishment-summary__header">
        <span className="replenishment-summary__icon">
          <Icon name="layers" size={18} />
        </span>
        <div>
          <p className="replenishment-summary__eyebrow">Planejamento de compra</p>
          <h3 className="replenishment-summary__title">Resumo da solicitação</h3>
        </div>
      </div>

      <div className="replenishment-summary__metrics">
        <div>
          <span>Itens selecionados</span>
          <strong>{formatNumber(selectedProducts.length)}</strong>
        </div>
        <div>
          <span>Unidades sugeridas</span>
          <strong>{formatNumber(units)}</strong>
        </div>
        <div className="replenishment-summary__total">
          <span>Investimento estimado</span>
          <strong>{formatCurrency(cost)}</strong>
        </div>
      </div>

      <Button
        block
        iconLeft={<Icon name="send" size={16} />}
        disabled={selectedProducts.length === 0}
        onClick={onGenerate}
      >
        Gerar solicitação de reposição
      </Button>

      <p className="replenishment-summary__hint">
        A solicitação será revisada e executada pelo backend. Nenhum pedido é enviado
        ao fornecedor neste ambiente demonstrativo.
      </p>

      {request ? (
        <div className="replenishment-summary__request">
          <p className="replenishment-summary__request-title">
            <Icon name="check" size={14} /> Solicitação registrada
          </p>
          <p className="replenishment-summary__request-text">
            Protocolo <strong>{request.protocol}</strong> · {request.items}{' '}
            {request.items === 1 ? 'item' : 'itens'} · {formatCurrency(request.total)}
          </p>
        </div>
      ) : null}
    </aside>
  )
}

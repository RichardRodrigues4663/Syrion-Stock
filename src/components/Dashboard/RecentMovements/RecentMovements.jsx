import { Link } from 'react-router'
import Icon from '../../Ui/Icon/Icon'
import { formatDateTime } from '../../../utils/formatters'
import { MOVEMENT_TYPE_META } from '../../../utils/inventory'
import './RecentMovements.css'

const MOVEMENT_ICON = {
  entrada: 'arrowDown',
  saida: 'arrowUp',
  ajuste: 'refresh',
}

export default function RecentMovements({ movements, products }) {
  return (
    <div className="recent-movements">
      {movements.length === 0 ? (
        <p className="recent-movements__empty">Nenhuma movimentação registrada.</p>
      ) : (
        <ul className="recent-movements__list">
          {movements.map((movement) => {
            const meta = MOVEMENT_TYPE_META[movement.type] ?? MOVEMENT_TYPE_META.ajuste
            const product = products.find(
              (item) => String(item.id) === String(movement.productId),
            )

            return (
              <li key={movement.id} className="recent-movements__item">
                <span className={`recent-movements__icon recent-movements__icon--${meta.tone}`}>
                  <Icon name={MOVEMENT_ICON[movement.type] ?? 'transfer'} size={14} />
                </span>
                <div className="recent-movements__info">
                  <p className="recent-movements__name">
                    {product?.nome ?? movement.productName ?? 'Produto removido'}
                  </p>
                  <p className="recent-movements__meta">
                    {meta.label} · {movement.reason} · {formatDateTime(movement.createdAt)}
                  </p>
                </div>
                <span
                  className={`recent-movements__amount recent-movements__amount--${meta.tone}`}
                >
                  {movement.quantity > 0 ? '+' : ''}
                  {movement.quantity}
                </span>
              </li>
            )
          })}
        </ul>
      )}

      <div className="recent-movements__footer">
        <Link to="/movimentacoes" className="recent-movements__link">
          Ver histórico completo
        </Link>
      </div>
    </div>
  )
}

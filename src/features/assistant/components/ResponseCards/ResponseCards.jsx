import { useState } from 'react'
import { useNavigate } from 'react-router'
import Icon from '../../../../components/Ui/Icon/Icon'
import { formatCurrency, formatNumber } from '../../../../utils/formatters'
import useAssistant from '../../hooks/useAssistant'
import './ResponseCards.css'

const ALERT_ICONS = {
  warning: 'alert',
  danger: 'alert',
  success: 'check',
  info: 'info',
}

function formatBlockValue(value, format) {
  return format === 'currency' ? formatCurrency(value) : formatNumber(value)
}

function TextBlock({ block }) {
  return <p className="response-text">{block.text}</p>
}

function MetricsBlock({ block }) {
  return (
    <div className="response-metrics">
      {block.items.map((item) => (
        <div
          key={`${item.label}-${item.value}`}
          className={`response-metric response-metric--${item.tone ?? 'neutral'}`}
        >
          <span className="response-metric__label">{item.label}</span>
          <strong className="response-metric__value">{item.value}</strong>
          {item.hint ? <span className="response-metric__hint">{item.hint}</span> : null}
        </div>
      ))}
    </div>
  )
}

function TableBlock({ block }) {
  return (
    <div className="response-block">
      {block.title ? <p className="response-block__title">{block.title}</p> : null}
      <div className="response-table-wrap">
        <table className="response-table">
          <thead>
            <tr>
              {block.columns.map((column) => (
                <th
                  key={column.key}
                  className={column.align ? `is-${column.align}` : undefined}
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row) => (
              <tr key={row.id ?? Object.values(row).join('-')}>
                {block.columns.map((column) => (
                  <td
                    key={column.key}
                    className={column.align ? `is-${column.align}` : undefined}
                  >
                    {row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function ChartBlock({ block }) {
  const max = Math.max(...block.data.map((item) => item.value), 1)

  return (
    <div className="response-block">
      {block.title ? <p className="response-block__title">{block.title}</p> : null}
      <div className="response-chart">
        {block.data.map((item) => (
          <div key={item.label} className="response-chart__row">
            <span className="response-chart__label" title={item.label}>
              {item.label}
            </span>
            <span className="response-chart__track">
              <span
                className="response-chart__bar"
                style={{ width: `${Math.max(4, (item.value / max) * 100)}%` }}
              />
            </span>
            <span className="response-chart__value">
              {formatBlockValue(item.value, block.format)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function AlertBlock({ block }) {
  const tone = block.tone ?? 'info'

  return (
    <div className={`response-alert response-alert--${tone}`}>
      <Icon name={ALERT_ICONS[tone] ?? 'info'} size={15} className="response-alert__icon" />
      <div>
        {block.title ? <p className="response-alert__title">{block.title}</p> : null}
        {block.text ? <p className="response-alert__text">{block.text}</p> : null}
      </div>
    </div>
  )
}

function ProductBlock({ block }) {
  const product = block.product
  if (!product) return null

  return (
    <div className="response-product">
      <div className="response-product__head">
        <div>
          <p className="response-product__name">{product.nome}</p>
          <p className="response-product__sku">{product.SKU}</p>
        </div>
        <span
          className={`response-product__status response-product__status--${
            product.statusTone ?? 'neutral'
          }`}
        >
          {product.status}
        </span>
      </div>
      <div className="response-product__grid">
        <div>
          <span>Categoria</span>
          <strong>{product.categoria}</strong>
        </div>
        <div>
          <span>Estoque</span>
          <strong>
            {product.EstoqueAtual} {product.unidade}
          </strong>
        </div>
        <div>
          <span>Mínimo</span>
          <strong>
            {product.EstoqueMin} {product.unidade}
          </strong>
        </div>
        <div>
          <span>Preço de venda</span>
          <strong>{formatCurrency(product.PrecoVenda)}</strong>
        </div>
      </div>
      <div className="response-product__footer">
        <span>Valor em estoque (custo)</span>
        <strong>{formatCurrency(product.valor)}</strong>
      </div>
    </div>
  )
}

function ConfirmationBlock({ block }) {
  const { confirmAction } = useAssistant()
  const navigate = useNavigate()
  const [status, setStatus] = useState('idle')

  const handleConfirm = async () => {
    setStatus('working')
    const result = await confirmAction(block.action)
    setStatus(result?.ok === false ? 'idle' : 'done')

    if (block.action?.route) navigate(block.action.route)
  }

  return (
    <div className="response-confirm">
      <div className="response-confirm__head">
        <span className="response-confirm__icon">
          <Icon name="shield" size={16} />
        </span>
        <div>
          <p className="response-confirm__title">{block.title}</p>
          <p className="response-confirm__text">{block.description}</p>
        </div>
      </div>

      {status === 'done' ? (
        <p className="response-confirm__result">
          <Icon name="check" size={14} /> Ação encaminhada com confirmação.
        </p>
      ) : status === 'dismissed' ? (
        <p className="response-confirm__result response-confirm__result--muted">
          Ação cancelada.
        </p>
      ) : (
        <div className="response-confirm__actions">
          <button
            type="button"
            className="response-confirm__primary"
            onClick={handleConfirm}
            disabled={status === 'working'}
          >
            {status === 'working' ? 'Enviando...' : block.confirmLabel ?? 'Confirmar'}
          </button>
          <button
            type="button"
            className="response-confirm__secondary"
            onClick={() => setStatus('dismissed')}
          >
            Agora não
          </button>
        </div>
      )}
    </div>
  )
}

function BlockRenderer({ block }) {
  switch (block.type) {
    case 'text':
      return <TextBlock block={block} />
    case 'metrics':
      return <MetricsBlock block={block} />
    case 'table':
      return <TableBlock block={block} />
    case 'chart':
      return <ChartBlock block={block} />
    case 'alert':
      return <AlertBlock block={block} />
    case 'product':
      return <ProductBlock block={block} />
    case 'confirmation':
      return <ConfirmationBlock block={block} />
    default:
      return null
  }
}

export default function ResponseCards({ blocks }) {
  return (
    <div className="response-cards">
      {blocks.map((block, index) => (
        <BlockRenderer key={`${block.type}-${index}`} block={block} />
      ))}
    </div>
  )
}

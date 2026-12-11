import { useState } from 'react'
import Button from '../../Ui/Button/Button'
import Field from '../../Ui/Field/Field'
import Icon from '../../Ui/Icon/Icon'
import Modal from '../../Ui/Modal/Modal'

const MOVEMENT_TYPES = [
  { value: 'entrada', label: 'Entrada', icon: 'arrowDown' },
  { value: 'saida', label: 'Saída', icon: 'arrowUp' },
  { value: 'ajuste', label: 'Ajuste', icon: 'refresh' },
]

const QUANTITY_LABEL = {
  entrada: 'Quantidade de entrada',
  saida: 'Quantidade de saída',
  ajuste: 'Novo saldo do produto',
}

/**
 * Saldo que o backend deveria gravar depois da movimentação.
 * Serve só para conferência na tela; o valor oficial continua no backend.
 */
function calculatePreviewStock(product, type, rawQuantity) {
  if (!product || rawQuantity === '') return null

  const quantity = Number(rawQuantity)
  if (!Number.isFinite(quantity)) return null

  const currentStock = Number(product.EstoqueAtual) || 0

  if (type === 'entrada') return currentStock + quantity
  if (type === 'saida') return currentStock - quantity
  return quantity
}

export default function MovementFormModal({ products, onClose, onSubmit }) {
  const [form, setForm] = useState({
    productId: products[0]?.id ?? '',
    type: 'entrada',
    quantity: '',
    reason: '',
  })
  const [error, setError] = useState('')

  const product = products.find((item) => String(item.id) === String(form.productId))
  const quantity = Number(form.quantity)
  const currentStock = Number(product?.EstoqueAtual) || 0

  const preview = calculatePreviewStock(product, form.type, form.quantity)

  const submitForm = (event) => {
    event.preventDefault()
    setError('')

    if (!product) {
      setError('Selecione um produto.')
      return
    }

    if (form.quantity === '' || Number.isNaN(quantity) || quantity < 0) {
      setError('Informe uma quantidade válida.')
      return
    }

    const result = onSubmit({
      productId: product.id,
      type: form.type,
      quantity,
      reason: form.reason,
    })

    if (result && result.ok === false) {
      setError(result.error)
    }
  }

  return (
    <Modal
      title="Registrar movimentação"
      description="O saldo definitivo é aplicado pelo backend. Esta tela apenas registra a intenção da operação."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="movement-form">
            Registrar movimentação
          </Button>
        </>
      }
    >
      <form id="movement-form" className="d-grid gap-3" onSubmit={submitForm} noValidate>
        <Field label="Tipo de movimentação">
          <div className="btn-group w-100" role="group" aria-label="Tipo de movimentação">
            {MOVEMENT_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                className={`btn btn-outline-secondary${
                  form.type === type.value ? ' active' : ''
                }`}
                onClick={() => setForm((current) => ({ ...current, type: type.value }))}
              >
                <Icon name={type.icon} size={15} />
                {type.label}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Produto" htmlFor="movement-product">
          <select
            id="movement-product"
            className="form-select"
            value={form.productId}
            onChange={(event) =>
              setForm((current) => ({ ...current, productId: event.target.value }))
            }
          >
            {products.map((item) => (
              <option key={item.id} value={item.id}>
                {item.nome} · {item.SKU}
              </option>
            ))}
          </select>
        </Field>

        <Field
          label={QUANTITY_LABEL[form.type]}
          htmlFor="movement-quantity"
          hint={form.type === 'ajuste' ? 'O valor informado substitui o saldo atual.' : undefined}
        >
          <input
            id="movement-quantity"
            type="number"
            min="0"
            step="1"
            className="form-control"
            value={form.quantity}
            onChange={(event) =>
              setForm((current) => ({ ...current, quantity: event.target.value }))
            }
          />
        </Field>

        <Field label="Motivo" htmlFor="movement-reason" optional>
          <input
            id="movement-reason"
            className="form-control"
            value={form.reason}
            onChange={(event) =>
              setForm((current) => ({ ...current, reason: event.target.value }))
            }
            placeholder="Ex.: Compra de fornecedor"
          />
        </Field>

        {product ? (
          <div className="d-flex flex-wrap justify-content-between gap-2 p-2 bg-body-tertiary border rounded-3 small text-secondary">
            <span>
              Estoque atual:{' '}
              <strong className="text-body">
                {currentStock} {product.unidade}
              </strong>
            </span>
            {preview !== null ? (
              <span className={preview < 0 ? 'text-danger' : ''}>
                Saldo calculado:{' '}
                <strong className={preview < 0 ? 'text-danger' : 'text-body'}>
                  {Math.max(preview, 0)} {product.unidade}
                </strong>
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="alert alert-info d-flex gap-2 small mb-0">
          <Icon name="info" size={16} className="flex-shrink-0 mt-1" />
          <span>
            O backend ainda não oferece rotas de movimentação. O registro fica apenas
            nesta sessão e não altera o estoque do banco de dados.
          </span>
        </div>

        {error ? <p className="invalid-feedback d-block mb-0">{error}</p> : null}
      </form>
    </Modal>
  )
}

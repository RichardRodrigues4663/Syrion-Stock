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

export default function MovementFormModal({ products, onClose, onSubmit }) {
  const [form, setForm] = useState({
    productId: products[0]?.id ?? '',
    type: 'entrada',
    quantity: '',
    reason: '',
  })
  const [error, setError] = useState('')

  const product = products.find((item) => item.id === form.productId)
  const quantity = Number(form.quantity)

  const preview =
    product && form.quantity !== '' && Number.isFinite(quantity)
      ? form.type === 'entrada'
        ? product.stock + quantity
        : form.type === 'saida'
          ? product.stock - quantity
          : quantity
      : null

  const handleSubmit = (event) => {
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
      productId: form.productId,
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
      description="Entradas e saídas atualizam o saldo do produto no ambiente demonstrativo."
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
      <form id="movement-form" className="d-grid gap-3" onSubmit={handleSubmit} noValidate>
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
                {item.name} · {item.sku}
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
                {product.stock} {product.unit}
              </strong>
            </span>
            {preview !== null ? (
              <span className={preview < 0 ? 'text-danger' : ''}>
                Após a operação:{' '}
                <strong className={preview < 0 ? 'text-danger' : 'text-body'}>
                  {Math.max(preview, 0)} {product.unit}
                </strong>
              </span>
            ) : null}
          </div>
        ) : null}

        {error ? <p className="invalid-feedback d-block mb-0">{error}</p> : null}
      </form>
    </Modal>
  )
}

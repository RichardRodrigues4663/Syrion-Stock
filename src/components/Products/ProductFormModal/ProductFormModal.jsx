import { useState } from 'react'
import Button from '../../Ui/Button/Button'
import Field from '../../Ui/Field/Field'
import Modal from '../../Ui/Modal/Modal'

const UNIT_OPTIONS = ['UN', 'CX', 'KG', 'L', 'PCT']

function buildInitialState(product, categories) {
  if (product) {
    return {
      name: product.name,
      sku: product.sku,
      categoryId: product.categoryId,
      unit: product.unit,
      costPrice: String(product.costPrice),
      salePrice: String(product.salePrice),
      stock: String(product.stock),
      minStock: String(product.minStock),
      location: product.location ?? '',
    }
  }

  return {
    name: '',
    sku: '',
    categoryId: categories[0]?.id ?? '',
    unit: 'UN',
    costPrice: '',
    salePrice: '',
    stock: '',
    minStock: '',
    location: '',
  }
}

export default function ProductFormModal({ product, categories, onClose, onSubmit }) {
  const [form, setForm] = useState(() => buildInitialState(product, categories))
  const [errors, setErrors] = useState({})

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const fieldClass = (name, base = 'form-control') =>
    `${base}${errors[name] ? ' is-invalid' : ''}`

  const validate = () => {
    const next = {}

    if (!form.name.trim()) next.name = 'Informe o nome do produto.'
    if (!form.sku.trim()) next.sku = 'Informe o SKU.'
    if (!form.categoryId) next.categoryId = 'Selecione uma categoria.'

    const costPrice = Number(form.costPrice)
    const salePrice = Number(form.salePrice)
    const stock = Number(form.stock)
    const minStock = Number(form.minStock)

    if (form.costPrice === '' || Number.isNaN(costPrice) || costPrice < 0) {
      next.costPrice = 'Informe um custo válido.'
    }
    if (form.salePrice === '' || Number.isNaN(salePrice) || salePrice < 0) {
      next.salePrice = 'Informe um preço de venda válido.'
    }
    if (form.stock === '' || Number.isNaN(stock) || stock < 0) {
      next.stock = 'Informe o estoque atual.'
    }
    if (form.minStock === '' || Number.isNaN(minStock) || minStock < 0) {
      next.minStock = 'Informe o estoque mínimo.'
    }

    return next
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      categoryId: form.categoryId,
      unit: form.unit,
      costPrice: Number(form.costPrice),
      salePrice: Number(form.salePrice),
      stock: Number(form.stock),
      minStock: Number(form.minStock),
      location: form.location.trim(),
    })
  }

  return (
    <Modal
      title={product ? 'Editar produto' : 'Novo produto'}
      description={
        product
          ? 'Atualize os dados cadastrais e os limites de estoque.'
          : 'Cadastre um novo item no catálogo do SYRION Stock.'
      }
      size="lg"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="product-form">
            {product ? 'Salvar alterações' : 'Cadastrar produto'}
          </Button>
        </>
      }
    >
      <form id="product-form" className="row g-3" onSubmit={handleSubmit} noValidate>
        <div className="col-12">
          <Field label="Nome do produto" htmlFor="product-name" error={errors.name}>
            <input
              id="product-name"
              className={fieldClass('name')}
              value={form.name}
              onChange={update('name')}
              placeholder="Ex.: Café Torrado 500g"
              aria-invalid={Boolean(errors.name)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="SKU" htmlFor="product-sku" error={errors.sku} hint="Identificador único do item.">
            <input
              id="product-sku"
              className={fieldClass('sku')}
              value={form.sku}
              onChange={update('sku')}
              placeholder="Ex.: CAF-500-003"
              aria-invalid={Boolean(errors.sku)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Categoria" htmlFor="product-category" error={errors.categoryId}>
            <select
              id="product-category"
              className={fieldClass('categoryId', 'form-select')}
              value={form.categoryId}
              onChange={update('categoryId')}
              aria-invalid={Boolean(errors.categoryId)}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Unidade" htmlFor="product-unit">
            <select
              id="product-unit"
              className="form-select"
              value={form.unit}
              onChange={update('unit')}
            >
              {UNIT_OPTIONS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Localização" htmlFor="product-location" optional>
            <input
              id="product-location"
              className="form-control"
              value={form.location}
              onChange={update('location')}
              placeholder="Ex.: A1-01"
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Custo unitário (R$)" htmlFor="product-cost" error={errors.costPrice}>
            <input
              id="product-cost"
              type="number"
              min="0"
              step="0.01"
              className={fieldClass('costPrice')}
              value={form.costPrice}
              onChange={update('costPrice')}
              aria-invalid={Boolean(errors.costPrice)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Preço de venda (R$)" htmlFor="product-price" error={errors.salePrice}>
            <input
              id="product-price"
              type="number"
              min="0"
              step="0.01"
              className={fieldClass('salePrice')}
              value={form.salePrice}
              onChange={update('salePrice')}
              aria-invalid={Boolean(errors.salePrice)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Estoque atual" htmlFor="product-stock" error={errors.stock}>
            <input
              id="product-stock"
              type="number"
              min="0"
              step="1"
              className={fieldClass('stock')}
              value={form.stock}
              onChange={update('stock')}
              aria-invalid={Boolean(errors.stock)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field
            label="Estoque mínimo"
            htmlFor="product-min"
            error={errors.minStock}
            hint="Ponto de reposição do produto."
          >
            <input
              id="product-min"
              type="number"
              min="0"
              step="1"
              className={fieldClass('minStock')}
              value={form.minStock}
              onChange={update('minStock')}
              aria-invalid={Boolean(errors.minStock)}
            />
          </Field>
        </div>
      </form>
    </Modal>
  )
}

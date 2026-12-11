import { useState } from 'react'
import Button from '../../Ui/Button/Button'
import Field from '../../Ui/Field/Field'
import Modal from '../../Ui/Modal/Modal'

const UNIT_OPTIONS = ['UN', 'CX', 'KG', 'L', 'PCT']

const EMPTY_FORM = {
  nome: '',
  SKU: '',
  categoria: '',
  unidade: 'UN',
  localizacao: '',
  cstUnit: '',
  PrecoVenda: '',
  EstoqueAtual: '',
  EstoqueMin: '',
}

function buildInitialForm(product) {
  if (!product) return { ...EMPTY_FORM }

  return {
    nome: product.nome ?? '',
    SKU: product.SKU ?? '',
    categoria: product.categoria ?? '',
    unidade: product.unidade ?? 'UN',
    localizacao: product.localizacao ?? '',
    cstUnit: product.cstUnit ?? '',
    PrecoVenda: product.PrecoVenda ?? '',
    EstoqueAtual: product.EstoqueAtual ?? '',
    EstoqueMin: product.EstoqueMin ?? '',
  }
}

function parseNumber(value) {
  return value === '' || value === null || value === undefined ? Number.NaN : Number(value)
}

export default function ProductFormModal({
  product,
  categories,
  onClose,
  onSubmit,
  saving = false,
  submitError = '',
}) {
  const [form, setForm] = useState(() => buildInitialForm(product))
  const [errors, setErrors] = useState({})

  const changeField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const fieldClass = (name, base = 'form-control') =>
    `${base}${errors[name] ? ' is-invalid' : ''}`

  const validateForm = () => {
    const next = {}

    if (!form.nome.trim()) next.nome = 'Informe o nome do produto.'
    if (!form.SKU.trim()) next.SKU = 'Informe o SKU.'
    if (!form.categoria.trim()) next.categoria = 'Informe a categoria.'

    const cstUnit = parseNumber(form.cstUnit)
    const PrecoVenda = parseNumber(form.PrecoVenda)
    const EstoqueAtual = form.EstoqueAtual === '' ? 0 : parseNumber(form.EstoqueAtual)
    const EstoqueMin = form.EstoqueMin === '' ? 0 : parseNumber(form.EstoqueMin)

    if (Number.isNaN(cstUnit) || cstUnit < 0) {
      next.cstUnit = 'Informe um custo unitário válido.'
    }
    if (Number.isNaN(PrecoVenda) || PrecoVenda < 0) {
      next.PrecoVenda = 'Informe um preço de venda válido.'
    }
    if (Number.isNaN(EstoqueAtual) || EstoqueAtual < 0) {
      next.EstoqueAtual = 'Informe o estoque atual.'
    }
    if (Number.isNaN(EstoqueMin) || EstoqueMin < 0) {
      next.EstoqueMin = 'Informe o estoque mínimo.'
    }

    return next
  }

  const submitForm = (event) => {
    event.preventDefault()
    const nextErrors = validateForm()
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    onSubmit({
      nome: form.nome.trim(),
      SKU: form.SKU.trim().toUpperCase(),
      categoria: form.categoria.trim(),
      unidade: form.unidade,
      localizacao: form.localizacao.trim(),
      cstUnit: Number(form.cstUnit),
      PrecoVenda: Number(form.PrecoVenda),
      EstoqueAtual: form.EstoqueAtual === '' ? 0 : Number(form.EstoqueAtual),
      EstoqueMin: form.EstoqueMin === '' ? 0 : Number(form.EstoqueMin),
    })
  }

  const categoryOptions = categories.map((category) => category.name)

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
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" form="product-form" disabled={saving}>
            {saving ? 'Salvando...' : product ? 'Salvar alterações' : 'Cadastrar produto'}
          </Button>
        </>
      }
    >
      <form id="product-form" className="row g-3" onSubmit={submitForm} noValidate>
        {submitError ? (
          <div className="col-12">
            <div className="alert alert-danger mb-0" role="alert">
              {submitError}
            </div>
          </div>
        ) : null}

        <div className="col-12">
          <Field label="Nome do produto" htmlFor="product-name" error={errors.nome}>
            <input
              id="product-name"
              className={fieldClass('nome')}
              value={form.nome}
              onChange={changeField('nome')}
              placeholder="Ex.: Café Torrado 500g"
              aria-invalid={Boolean(errors.nome)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field
            label="SKU"
            htmlFor="product-sku"
            error={errors.SKU}
            hint="Identificador único do item."
          >
            <input
              id="product-sku"
              className={fieldClass('SKU')}
              value={form.SKU}
              onChange={changeField('SKU')}
              placeholder="Ex.: CAF-500-003"
              aria-invalid={Boolean(errors.SKU)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field
            label="Categoria"
            htmlFor="product-category"
            error={errors.categoria}
            hint="O backend guarda a categoria como texto livre."
          >
            <input
              id="product-category"
              className={fieldClass('categoria')}
              list="product-category-options"
              value={form.categoria}
              onChange={changeField('categoria')}
              placeholder="Ex.: Bebidas"
              aria-invalid={Boolean(errors.categoria)}
            />
            <datalist id="product-category-options">
              {categoryOptions.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Unidade" htmlFor="product-unit">
            <select
              id="product-unit"
              className="form-select"
              value={form.unidade}
              onChange={changeField('unidade')}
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
              value={form.localizacao}
              onChange={changeField('localizacao')}
              placeholder="Ex.: A1-01"
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Custo unitário (R$)" htmlFor="product-cost" error={errors.cstUnit}>
            <input
              id="product-cost"
              type="number"
              min="0"
              step="0.01"
              className={fieldClass('cstUnit')}
              value={form.cstUnit}
              onChange={changeField('cstUnit')}
              aria-invalid={Boolean(errors.cstUnit)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Preço de venda (R$)" htmlFor="product-price" error={errors.PrecoVenda}>
            <input
              id="product-price"
              type="number"
              min="0"
              step="0.01"
              className={fieldClass('PrecoVenda')}
              value={form.PrecoVenda}
              onChange={changeField('PrecoVenda')}
              aria-invalid={Boolean(errors.PrecoVenda)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field label="Estoque atual" htmlFor="product-stock" error={errors.EstoqueAtual}>
            <input
              id="product-stock"
              type="number"
              min="0"
              step="1"
              className={fieldClass('EstoqueAtual')}
              value={form.EstoqueAtual}
              onChange={changeField('EstoqueAtual')}
              aria-invalid={Boolean(errors.EstoqueAtual)}
            />
          </Field>
        </div>

        <div className="col-md-6">
          <Field
            label="Estoque mínimo"
            htmlFor="product-min"
            error={errors.EstoqueMin}
            hint="Ponto de reposição do produto."
          >
            <input
              id="product-min"
              type="number"
              min="0"
              step="1"
              className={fieldClass('EstoqueMin')}
              value={form.EstoqueMin}
              onChange={changeField('EstoqueMin')}
              aria-invalid={Boolean(errors.EstoqueMin)}
            />
          </Field>
        </div>
      </form>
    </Modal>
  )
}

import { useState } from 'react'
import Button from '../../Ui/Button/Button'
import Field from '../../Ui/Field/Field'
import Modal from '../../Ui/Modal/Modal'
import './CategoryFormModal.css'

const ACCENTS = [
  { value: 'blue', label: 'Azul' },
  { value: 'amber', label: 'Âmbar' },
  { value: 'teal', label: 'Turquesa' },
  { value: 'violet', label: 'Violeta' },
  { value: 'green', label: 'Verde' },
  { value: 'slate', label: 'Grafite' },
]

export default function CategoryFormModal({ category, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: category?.name ?? '',
    description: category?.description ?? '',
    accent: category?.accent ?? 'blue',
  })
  const [errors, setErrors] = useState({})

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    if (!form.name.trim()) {
      setErrors({ name: 'Informe o nome da categoria.' })
      return
    }

    onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      accent: form.accent,
    })
  }

  return (
    <Modal
      title={category ? 'Editar categoria' : 'Nova categoria'}
      description="Agrupe produtos para facilitar a análise e a reposição."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="category-form">
            {category ? 'Salvar alterações' : 'Criar categoria'}
          </Button>
        </>
      }
    >
      <form id="category-form" className="d-grid gap-3" onSubmit={handleSubmit} noValidate>
        <Field label="Nome da categoria" htmlFor="category-name" error={errors.name}>
          <input
            id="category-name"
            className={`form-control${errors.name ? ' is-invalid' : ''}`}
            value={form.name}
            onChange={update('name')}
            placeholder="Ex.: Bebidas"
            aria-invalid={Boolean(errors.name)}
          />
        </Field>

        <Field label="Descrição" htmlFor="category-description" optional>
          <textarea
            id="category-description"
            className="form-control"
            rows={3}
            value={form.description}
            onChange={update('description')}
            placeholder="Resumo dos itens agrupados nesta categoria."
          />
        </Field>

        <Field label="Cor de identificação" htmlFor="category-accent">
          <div className="d-flex align-items-center gap-2">
            <span className={`category-form__swatch category-form__swatch--${form.accent}`} />
            <select
              id="category-accent"
              className="form-select"
              value={form.accent}
              onChange={update('accent')}
            >
              {ACCENTS.map((accent) => (
                <option key={accent.value} value={accent.value}>
                  {accent.label}
                </option>
              ))}
            </select>
          </div>
        </Field>
      </form>
    </Modal>
  )
}

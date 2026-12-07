import Icon from '../Icon/Icon'
import './SearchInput.css'

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Buscar...',
  label = 'Buscar',
  className = '',
}) {
  return (
    <div className={`input-group sy-search${className ? ` ${className}` : ''}`}>
      <span className="input-group-text bg-white text-secondary">
        <Icon name="search" size={16} />
      </span>
      <input
        type="search"
        className="form-control"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={label}
      />
      {value ? (
        <button
          type="button"
          className="btn btn-outline-secondary"
          onClick={() => onChange('')}
          aria-label="Limpar busca"
        >
          <Icon name="close" size={14} />
        </button>
      ) : null}
    </div>
  )
}

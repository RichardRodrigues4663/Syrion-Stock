import { useState } from 'react'
import Icon from '../Icon/Icon'
import './Pagination.css'

/**
 * Controles de paginação feita no backend (`page` e `limit`).
 *
 * O backend não informa o total de registros. O botão "Próxima" só fica ativo
 * quando a página atual veio cheia (`hasMore`), que é o único indício de que
 * existe mais dado depois dela.
 *
 * `visibleCount` é a quantidade depois dos filtros da tela; sem ele, o rótulo
 * mostra apenas o total carregado.
 */
export default function Pagination({
  page = 1,
  pageSize = 50,
  pageSizeOptions = [25, 50, 100],
  hasMore = false,
  totalPages = null,
  itemCount = 0,
  visibleCount = null,
  loading = false,
  onPageChange,
  onPageSizeChange,
  className = '',
}) {
  const [jumpValue, setJumpValue] = useState(String(page))
  const [jumpPageSource, setJumpPageSource] = useState(page)

  // Quando a página muda por fora, o campo volta a mostrar a página atual.
  if (jumpPageSource !== page) {
    setJumpPageSource(page)
    setJumpValue(String(page))
  }

  const canGoBack = page > 1 && !loading
  const canGoForward = hasMore && !loading
  const lastPage = totalPages !== null && page >= totalPages

  function goTo(target) {
    if (typeof onPageChange !== 'function') return
    if (target < 1 || target === page) return
    onPageChange(target)
  }

  // Lê o valor do próprio campo: se a pessoa digita e aperta Enter rápido, o
  // estado ainda pode estar com o valor anterior.
  function commitJump(rawValue) {
    const target = Math.trunc(Number(rawValue))
    setJumpValue(String(page))

    if (!Number.isFinite(target) || target < 1) return
    goTo(target)
  }

  const countLabel =
    visibleCount !== null && visibleCount !== itemCount
      ? `${visibleCount} de ${itemCount} itens nesta página`
      : `${itemCount} ${itemCount === 1 ? 'item nesta página' : 'itens nesta página'}`

  return (
    <div
      className={`sy-pagination d-flex flex-wrap align-items-center justify-content-between gap-2 px-3 py-2${
        className ? ` ${className}` : ''
      }`}
    >
      <div className="d-flex align-items-center gap-2">
        <span className="sy-pagination__count">{countLabel}</span>

        <select
          className="form-select form-select-sm sy-pagination__select"
          value={pageSize}
          onChange={(event) => onPageSizeChange?.(Number(event.target.value))}
          aria-label="Itens por página"
          disabled={loading}
        >
          {pageSizeOptions.map((option) => (
            <option key={option} value={option}>
              {option} por página
            </option>
          ))}
        </select>
      </div>

      <div className="d-flex align-items-center gap-2">
        <button
          type="button"
          className="sy-pagination__button sy-pagination__button--prev"
          onClick={() => goTo(page - 1)}
          disabled={!canGoBack}
          aria-label="Página anterior"
          title="Página anterior"
        >
          <Icon name="arrowRight" size={15} />
        </button>

        <label className="sy-pagination__page mb-0">
          <span className="sy-pagination__label">Página</span>
          <input
            type="number"
            min="1"
            className="form-control form-control-sm sy-pagination__input"
            value={jumpValue}
            onChange={(event) => setJumpValue(event.target.value)}
            onBlur={(event) => commitJump(event.currentTarget.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commitJump(event.currentTarget.value)
              }
            }}
            aria-label="Ir para a página"
            disabled={loading}
          />
          {totalPages !== null ? (
            <span className="sy-pagination__label">
              de {totalPages.toLocaleString('pt-BR')}
            </span>
          ) : null}
        </label>

        <button
          type="button"
          className="sy-pagination__button"
          onClick={() => goTo(page + 1)}
          disabled={!canGoForward}
          aria-label="Próxima página"
          title={lastPage ? 'Última página' : 'Próxima página'}
        >
          <Icon name="arrowRight" size={15} />
        </button>
      </div>
    </div>
  )
}

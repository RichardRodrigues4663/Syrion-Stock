import Icon from '../Icon/Icon'

export default function StateNotice({
  loading = false,
  error = null,
  onRetry,
  loadingMessage = 'Carregando produtos do backend...',
}) {
  if (loading) {
    return (
      <div className="alert alert-info d-flex align-items-center gap-2 mb-0" role="status">
        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
        <span>{loadingMessage}</span>
      </div>
    )
  }

  if (!error) return null

  return (
    <div className="alert alert-danger d-flex flex-wrap align-items-center gap-2 mb-0" role="alert">
      <Icon name="alert" size={16} />
      <span className="flex-grow-1">{error}</span>
      {onRetry ? (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Tentar novamente
        </button>
      ) : null}
    </div>
  )
}

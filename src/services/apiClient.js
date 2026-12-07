/**
 * Cliente HTTP central do SYRION Stock.
 *
 * A API ainda não existe. O arquivo já concentra configuração de base URL,
 * serialização, erros e cancelamento para que as integrações futuras não
 * espalhem `fetch` pelos componentes.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

async function readResponseBody(response) {
  if (response.status === 204) return null

  const contentType = response.headers.get('content-type') ?? ''
  if (contentType.includes('application/json')) {
    return response.json().catch(() => null)
  }

  return response.text().catch(() => null)
}

function resolveUrl(path) {
  if (/^https?:\/\//i.test(path)) return path
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

export async function request(path, { method = 'GET', body, headers, signal } = {}) {
  const requestHeaders = { Accept: 'application/json', ...headers }
  const config = { method, headers: requestHeaders, signal }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
    config.body = JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(resolveUrl(path), config)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError('Não foi possível conectar à API do SYRION Stock.', { payload: error })
  }

  const payload = await readResponseBody(response)

  if (!response.ok) {
    throw new ApiError(
      payload?.message ?? 'A API retornou um erro inesperado.',
      { status: response.status, payload },
    )
  }

  return payload
}

export const apiClient = {
  baseUrl: API_BASE_URL,
  request,
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
}

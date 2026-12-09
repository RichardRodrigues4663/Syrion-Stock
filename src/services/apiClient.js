/**
 * Cliente HTTP central do SYRION Stock.
 *
 * Concentra a base URL, a serialização, o cancelamento e a leitura do contrato
 * de erro do backend Express. Os controllers respondem erros como
 * `{ mensagem }` ou `{ erro }`, por isso os dois campos são interpretados.
 */
export const DEFAULT_API_BASE_URL = 'http://localhost:3000'

export const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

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

  // Uma resposta HTML quase sempre indica base URL errada: o servidor de
  // desenvolvimento devolve o index.html no lugar do JSON da API.
  if (contentType.includes('text/html')) return null

  return response.text().catch(() => null)
}

function resolveUrl(path) {
  if (/^https?:\/\//i.test(path)) return path
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

function extractErrorMessage(payload, fallback) {
  const candidate =
    typeof payload === 'string'
      ? payload
      : payload?.mensagem ?? payload?.erro ?? payload?.message

  return typeof candidate === 'string' && candidate.trim() ? candidate : fallback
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
      extractErrorMessage(payload, `A API retornou um erro (HTTP ${response.status}).`),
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
  delete: (path, body, options) => request(path, { ...options, method: 'DELETE', body }),
}

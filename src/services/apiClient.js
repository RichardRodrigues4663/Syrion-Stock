/**
 * Cliente HTTP do SYRION Stock.
 *
 * Concentra a base URL, o JSON e a leitura do erro do backend Express. Os
 * controllers respondem erros como `{ mensagem }` ou `{ erro }`, por isso os
 * dois campos são lidos.
 */
const DEFAULT_API_BASE_URL = 'http://localhost:3000'

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? DEFAULT_API_BASE_URL).replace(
  /\/+$/,
  '',
)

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

  // Resposta HTML quase sempre indica base URL errada: o servidor devolve o
  // index.html no lugar do JSON da API.
  if (contentType.includes('text/html')) return null

  return response.text().catch(() => null)
}

function extractErrorMessage(payload, fallback) {
  if (typeof payload === 'string') {
    return payload.trim() ? payload : fallback
  }

  const candidate = payload?.mensagem ?? payload?.erro ?? payload?.message
  return typeof candidate === 'string' && candidate.trim() ? candidate : fallback
}

async function request(path, { method = 'GET', body, headers, signal } = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  const requestHeaders = { Accept: 'application/json', ...headers }
  const config = { method, headers: requestHeaders, signal }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
    config.body = JSON.stringify(body)
  }

  let response

  try {
    response = await fetch(url, config)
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
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  delete: (path, body) => request(path, { method: 'DELETE', body }),
}

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message)
  }
}

function apiBase() {
  const configured = import.meta.env.VITE_API_BASE_URL
  if (configured) return configured.replace(/\/$/, '')
  if (typeof location !== 'undefined' && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    return location.protocol + '//' + location.hostname + ':4318/api/v1'
  }
  return '/api/v1'
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  let response: Response
  try {
    response = await fetch(apiBase() + path, {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch (error) {
    if (options.signal?.aborted) throw error
    throw new ApiError(0, 'NETWORK', '无法连接博客服务，请稍后重试。')
  }
  const data = response.status === 204 ? undefined : await response.json().catch(() => undefined)
  if (!response.ok) throw new ApiError(response.status, data?.code || 'HTTP_ERROR', data?.message || '请求未完成，请稍后重试。')
  if (response.status !== 204 && data === undefined) throw new ApiError(response.status, 'INVALID_RESPONSE', '博客服务返回的数据格式有误。')
  return data as T
}
export const json = (method: string, body: unknown): RequestInit => ({ method, body: JSON.stringify(body) })

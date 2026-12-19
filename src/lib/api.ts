import axios, { AxiosError } from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Token + 401 handling are wired by the auth store (avoids an import cycle).
let getToken: () => string | null = () => null
let onUnauthorized: () => void = () => {}

export const configureApi = (opts: { getToken: () => string | null; onUnauthorized: () => void }) => {
  getToken = opts.getToken
  onUnauthorized = opts.onUnauthorized
}

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const url = err.config?.url ?? ''
    if (err.response?.status === 401 && !url.startsWith('/auth/login') && !url.startsWith('/auth/register')) {
      onUnauthorized()
    }
    return Promise.reject(err)
  },
)

type ApiErrorBody = { error?: string; details?: { path?: string; message?: string }[] }

/** Human message from an API error, including the first validation detail. */
export const errorMessage = (err: unknown, fallback = 'Something went wrong'): string => {
  if (axios.isAxiosError(err)) {
    const body = err.response?.data as ApiErrorBody | undefined
    if (!err.response) return 'Cannot reach the server. Is the API running?'
    const detail = body?.details?.[0]
    if (detail?.message) return detail.path ? `${detail.path}: ${detail.message}` : detail.message
    return body?.error ?? fallback
  }
  return err instanceof Error ? err.message : fallback
}

/** Upload one image or MP4 through the admin API; returns its served URL. */
export const uploadFile = async (file: File, onProgress?: (pct: number) => void): Promise<string> => {
  const form = new FormData()
  form.append('file', file)
  const { data } = await api.post<{ url: string }>('/admin/uploads', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => e.total && onProgress?.(Math.round((e.loaded / e.total) * 100)),
  })
  return data.url
}

import type {
  ApiEnvelope,
  BackendAccountRequest,
  BackendAnalyticsSummary,
  BackendFile,
  BackendFolder,
  BackendMemo,
  BackendUser
} from '~/types/backend'

type JsonOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: Record<string, unknown> | FormData
  query?: Record<string, string | number | boolean | undefined>
  headers?: Record<string, string>
}

export class BackendApiError extends Error {
  status: number
  validationErrors: Record<string, string[]>

  constructor(message: string, status = 0, validationErrors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'BackendApiError'
    this.status = status
    this.validationErrors = validationErrors
  }
}

function xsrfCookie() {
  if (typeof document === 'undefined') return undefined
  const value = document.cookie.split('; ').find(cookie => cookie.startsWith('XSRF-TOKEN='))?.slice('XSRF-TOKEN='.length)
  return value ? decodeURIComponent(value) : undefined
}

/** Opt-in typed client for the proposed Laravel REST contract in BACKEND_INTEGRATION.md. */
export function useBackendApi() {
  const config = useRuntimeConfig()
  const base = String(config.public.apiBase || '').replace(/\/+$/, '')
  const prefix = `/${String(config.public.apiPrefix || '/api/v1').replace(/^\/+|\/+$/g, '')}`

  async function request<T>(path: string, options: JsonOptions = {}): Promise<ApiEnvelope<T>> {
    if (!base) throw new BackendApiError('Backend API is not configured. Set NUXT_PUBLIC_API_BASE to enable it.')

    const method = options.method || 'GET'
    const headers: Record<string, string> = { Accept: 'application/json', ...options.headers }
    const csrf = xsrfCookie()
    if (csrf && method !== 'GET') headers['X-XSRF-TOKEN'] = csrf

    try {
      return await $fetch<ApiEnvelope<T>>(`${base}${prefix}${path}`, {
        ...options,
        method,
        credentials: 'include',
        headers
      })
    } catch (error: unknown) {
      const failure = error as {
        status?: number
        statusCode?: number
        data?: { message?: string; errors?: Record<string, string[]> }
      }
      const status = failure.statusCode || failure.status || 0
      const message = failure.data?.message || (status === 401
        ? 'Sign in is required to continue.'
        : status === 403
          ? 'You do not have permission to do that.'
          : status === 422
            ? 'Some submitted information needs correction.'
            : 'The server could not complete the request. Please try again.')
      throw new BackendApiError(message, status, failure.data?.errors || {})
    }
  }

  return {
    configured: Boolean(base),
    async prepareCsrf() {
      if (!base) throw new BackendApiError('Backend API is not configured. Set NUXT_PUBLIC_API_BASE to enable it.')
      await $fetch(`${base}/sanctum/csrf-cookie`, { credentials: 'include' })
    },
    auth: {
      register: (body: { name: string; email: string; password: string; password_confirmation: string }) =>
        request<BackendUser>('/auth/register', { method: 'POST', body }),
      login: (body: { email: string; password: string }) =>
        request<{ user: BackendUser }>('/auth/login', { method: 'POST', body }),
      me: () => request<BackendUser>('/auth/me'),
      logout: () => request<null>('/auth/logout', { method: 'POST' })
    },
    accounts: {
      requests: () => request<BackendAccountRequest[]>('/account-requests'),
      review: (requestId: number, body: { decision: 'approve' | 'deny'; role?: 'admin' | 'teacher'; review_note?: string }) =>
        request<BackendAccountRequest>(`/account-requests/${requestId}`, { method: 'PATCH', body })
    },
    folders: {
      list: () => request<BackendFolder[]>('/folders'),
      create: (body: { name: string; description?: string; parent_folder_id?: number | null }) =>
        request<BackendFolder>('/folders', { method: 'POST', body })
    },
    files: {
      list: (query?: Record<string, string | number | boolean | undefined>) => request<BackendFile[]>('/files', { query }),
      upload: (file: File, metadata: { folder_id?: number | null; school_year: string; description?: string; keywords?: string }) => {
        const body = new FormData()
        body.set('file', file)
        for (const [key, value] of Object.entries(metadata)) if (value !== undefined && value !== null) body.set(key, String(value))
        return request<BackendFile>('/files', { method: 'POST', body })
      },
      update: (fileId: number, body: Partial<Pick<BackendFile, 'folder_id' | 'school_year' | 'grade_level' | 'section' | 'description' | 'keywords' | 'starred'>>) =>
        request<BackendFile>(`/files/${fileId}`, { method: 'PATCH', body: body as Record<string, unknown> }),
      trash: (fileId: number) => request<BackendFile>(`/files/${fileId}`, { method: 'DELETE' }),
      restore: (fileId: number) => request<BackendFile>(`/files/${fileId}/restore`, { method: 'POST' }),
      permanentlyDelete: (fileId: number) => request<null>(`/files/${fileId}/permanent`, { method: 'DELETE' }),
      download: async (fileId: number) => {
        if (!base) throw new BackendApiError('Backend API is not configured. Set NUXT_PUBLIC_API_BASE to enable it.')
        try {
          return await $fetch<Blob>(`${base}${prefix}/files/${fileId}/download`, { credentials: 'include', responseType: 'blob' })
        } catch (error: unknown) {
          const failure = error as { status?: number; statusCode?: number }
          throw new BackendApiError('The file could not be downloaded.', failure.statusCode || failure.status || 0)
        }
      },
      bulkTrash: (fileIds: number[]) => request<{ affected: number }>('/files/bulk-trash', { method: 'POST', body: { file_ids: fileIds } })
    },
    memos: {
      list: (query?: Record<string, string | number | boolean | undefined>) => request<BackendMemo[]>('/memos', { query }),
      create: (body: { title: string; details?: string; scheduled_at: string; school_year?: string }) =>
        request<BackendMemo>('/memos', { method: 'POST', body }),
      remove: (memoId: number) => request<null>(`/memos/${memoId}`, { method: 'DELETE' })
    },
    analytics: {
      summary: (query?: Record<string, string | number | boolean | undefined>) => request<BackendAnalyticsSummary>('/analytics/summary', { query })
    }
  }
}

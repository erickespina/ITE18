import type {
  ApiEnvelope,
  BackendActivityLog,
  BackendAuthUser,
  BackendErrorEnvelope,
  BackendFileDetail,
  BackendFileRecord,
  BackendFormField,
  BackendFormType,
  BackendHealth,
  BackendLoginResult,
  BackendMemorandum,
  BackendRole,
  BackendStudent,
  BackendStudentPage,
  BackendUser
} from '~/types/backend'

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: Record<string, unknown>
  query?: Record<string, string | number | boolean | undefined>
  headers?: Record<string, string>
  authenticated?: boolean
}

export class BackendApiError extends Error {
  status: number
  validationErrors: BackendErrorEnvelope['errors']

  constructor(message: string, status = 0, validationErrors: BackendErrorEnvelope['errors'] = []) {
    super(message)
    this.name = 'BackendApiError'
    this.status = status
    this.validationErrors = validationErrors
  }
}

/** Opt-in client for the existing NestJS API. It does not change the local demo storage. */
export function useBackendApi() {
  const config = useRuntimeConfig()
  const base = String(config.public.apiBase || '').replace(/\/+$/, '')
  const prefix = `/${String(config.public.apiPrefix || '/api').replace(/^\/+|\/+$/g, '')}`
  const token = useState<string | null>('northfield.nest-api-token', () => null)

  if (import.meta.client && !token.value) {
    token.value = sessionStorage.getItem('northfield.nest-api-token')
  }

  function saveToken(value: string | null) {
    token.value = value
    if (!import.meta.client) return
    if (value) sessionStorage.setItem('northfield.nest-api-token', value)
    else sessionStorage.removeItem('northfield.nest-api-token')
  }

  async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiEnvelope<T>> {
    if (!base) throw new BackendApiError('NestJS API is not configured. Set NUXT_PUBLIC_API_BASE to enable it.')

    const { authenticated = true, ...fetchOptions } = options
    const headers: Record<string, string> = { Accept: 'application/json', ...fetchOptions.headers }
    if (authenticated && token.value) headers.Authorization = `Bearer ${token.value}`

    try {
      return await $fetch<ApiEnvelope<T>>(`${base}${prefix}${path}`, {
        ...fetchOptions,
        credentials: 'omit',
        headers
      })
    } catch (error: unknown) {
      const failure = error as {
        status?: number
        statusCode?: number
        data?: BackendErrorEnvelope
      }
      const status = failure.statusCode || failure.status || 0
      const localApi = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(base)
      const frontendOrigin = import.meta.client ? window.location.origin : 'the frontend origin'
      const message = failure.data?.message || (status === 0
        ? localApi
          ? `Cannot reach the local NestJS API at ${base}${prefix}. Start the backend locally and allow ${frontendOrigin} in its CORS settings.`
          : `Cannot reach the deployed NestJS API at ${base}${prefix}. Check that the deployment is live and its CORS settings allow ${frontendOrigin}.`
        : status === 401
          ? 'Sign in is required or your session has expired.'
          : status === 403
            ? 'You do not have permission to do that.'
            : status === 422
              ? 'Some submitted information needs correction.'
              : status === 503
                ? 'The NestJS API is running, but its database is unavailable. Check the backend database connection.'
                : 'The server could not complete the request. Please try again.')
      throw new BackendApiError(message, status, failure.data?.errors || [])
    }
  }

  return {
    configured: Boolean(base),
    hasSession: computed(() => Boolean(token.value)),
    auth: {
      login: async (body: { username: string; password: string }) => {
        const response = await request<BackendLoginResult>('/auth/login', {
          method: 'POST', body, authenticated: false
        })
        if (response.data?.token) saveToken(response.data.token)
        return response
      },
      me: () => request<BackendAuthUser>('/auth/me'),
      changePassword: (body: { oldPassword: string; newPassword: string }) =>
        request<unknown>('/auth/password', { method: 'PUT', body }),
      /** NestJS has no logout endpoint; this only clears this browser's saved JWT. */
      logout: () => saveToken(null)
    },
    users: {
      list: () => request<BackendUser[]>('/users'),
      get: (id: number) => request<BackendUser>(`/users/${id}`),
      create: (body: { username: string; email: string; password: string; role: BackendRole }) =>
        request<BackendUser>('/users', { method: 'POST', body }),
      update: (id: number, body: Partial<{ email: string; password: string; role: BackendRole; isActive: boolean }>) =>
        request<BackendUser>(`/users/${id}`, { method: 'PUT', body }),
      remove: (id: number) => request<{ message: string }>(`/users/${id}`, { method: 'DELETE' })
    },
    schoolForms: {
      list: (query?: { formType?: string; schoolYear?: string; gradeLevel?: string; section?: string }) =>
        request<BackendFileRecord[]>('/files', { query }),
      get: (id: number) => request<BackendFileRecord>(`/files/${id}`),
      create: (body: {
        formTypeId: number
        schoolYear: string
        gradeLevel?: string
        section?: string
        details: Array<{ fieldId: number; studentId?: number | null; rowNo?: number; value?: string | null }>
      }) => request<{ fileId: number; formTypeId: number; schoolYear: string; gradeLevel: string | null; section: string | null; detailsSaved: number }>('/files', { method: 'POST', body }),
      update: (id: number, body: Partial<{ schoolYear: string; gradeLevel: string | null; section: string | null; details: BackendFileDetail[] }>) =>
        request<BackendFileRecord>(`/files/${id}`, { method: 'PUT', body }),
      remove: (id: number) => request<{ message: string }>(`/files/${id}`, { method: 'DELETE' })
    },
    students: {
      list: (query?: { search?: string; page?: number; limit?: number }) => request<BackendStudentPage>('/students', { query }),
      get: (id: number) => request<BackendStudent>(`/students/${id}`),
      create: (body: Record<string, unknown>) => request<BackendStudent>('/students', { method: 'POST', body }),
      update: (id: number, body: Record<string, unknown>) => request<BackendStudent>(`/students/${id}`, { method: 'PUT', body }),
      saveParents: (id: number, body: Record<string, unknown>) => request<unknown>(`/students/${id}/parents`, { method: 'PUT', body }),
      saveGuardian: (id: number, body: Record<string, unknown>) => request<unknown>(`/students/${id}/guardian`, { method: 'PUT', body }),
      remove: (id: number) => request<{ message: string }>(`/students/${id}`, { method: 'DELETE' })
    },
    formTypes: {
      list: () => request<BackendFormType[]>('/form-types'),
      fields: (id: number) => request<BackendFormField[]>(`/form-types/${id}/fields`),
      addField: (id: number, body: { fieldName: string; dataType?: BackendFormField['dataType']; isRequired?: boolean }) =>
        request<BackendFormField>(`/form-types/${id}/fields`, { method: 'POST', body }),
      updateField: (id: number, body: Partial<Pick<BackendFormField, 'fieldName' | 'dataType' | 'isRequired'>>) =>
        request<BackendFormField>(`/form-fields/${id}`, { method: 'PUT', body }),
      removeField: (id: number) => request<{ message: string }>(`/form-fields/${id}`, { method: 'DELETE' })
    },
    lookups: {
      genders: () => request<unknown[]>('/genders'),
      motherTongues: () => request<unknown[]>('/mother-tongues'),
      religions: () => request<unknown[]>('/religions'),
      remarks: () => request<unknown[]>('/remarks')
    },
    activityLogs: {
      list: (query?: { userId?: number; fileId?: number; action?: BackendActivityLog['action'] }) =>
        request<BackendActivityLog[]>('/activity-logs', { query }),
      forFile: (id: number) => request<BackendActivityLog[]>(`/files/${id}/logs`)
    },
    health: {
      check: () => request<BackendHealth>('/health', { authenticated: false })
    },
    memorandums: {
      list: () => request<BackendMemorandum[]>('/memorandums'),
      create: (body: { title: string; date: string; details?: string }) =>
        request<BackendMemorandum>('/memorandums', { method: 'POST', body }),
      update: (id: number, body: Partial<{ title: string; date: string; details: string }>) =>
        request<BackendMemorandum>(`/memorandums/${id}`, { method: 'PATCH', body }),
      remove: (id: number) => request<{ message: string }>(`/memorandums/${id}`, { method: 'DELETE' })
    }
  }
}

export type BackendRole = 'admin' | 'teacher'
export type BackendAccountStatus = 'pending' | 'active' | 'inactive' | 'denied'
export type BackendFileAction = 'create' | 'view' | 'edit' | 'delete' | 'download'

/** Laravel API resource shape; database snake_case is translated at this boundary. */
export type ApiEnvelope<T> = {
  data: T
  message?: string
  errors?: Record<string, string[]>
  meta?: { current_page?: number; last_page?: number; per_page?: number; total?: number }
  links?: { first?: string | null; last?: string | null; prev?: string | null; next?: string | null }
}

export type BackendUser = {
  user_id: number
  name: string
  username: string
  email: string
  role: BackendRole
  status: BackendAccountStatus
  created_at: string
}

export type BackendFolder = {
  folder_id: number
  name: string
  description?: string | null
  parent_folder_id?: number | null
  created_by: number
  created_at: string
  updated_at: string
}

export type BackendFile = {
  file_id: number
  user_id: number
  folder_id: number | null
  form_type_id: number | null
  original_filename: string
  storage_key: string
  mime_type: string
  size_bytes: number
  school_year: string
  grade_level?: string | null
  section?: string | null
  description?: string | null
  keywords?: string | null
  uploaded_by?: { user_id: number; name: string } | null
  starred?: boolean
  deleted_at?: string | null
  created_at: string
  updated_at: string
}

export type BackendMemo = {
  memo_id: number
  title: string
  details: string | null
  scheduled_at: string
  created_by: number
  school_year?: string | null
  created_at: string
  updated_at: string
}

export type BackendAccountRequest = BackendUser & {
  reviewed_by?: number | null
  reviewed_at?: string | null
  review_note?: string | null
}

export type BackendAnalyticsSummary = {
  files_by_folder: Array<{ folder_id: number | null; folder_name: string; count: number }>
  files_by_type: Array<{ mime_type: string; count: number }>
  files_by_school_year: Array<{ school_year: string; count: number }>
}

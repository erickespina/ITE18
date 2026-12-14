export type BackendRole = 'admin' | 'teacher'

export type BackendValidationError = {
  field: string
  message: string
}

/** Success envelope returned by the NestJS ResponseInterceptor. */
export type ApiEnvelope<T> = {
  status: 'success'
  data?: T
  message?: string
  meta?: Record<string, unknown>
}

export type BackendErrorEnvelope = {
  status: 'error'
  message: string
  errors?: BackendValidationError[]
}

export type BackendUser = {
  userId: number
  username: string
  email: string
  role: BackendRole
  isActive: boolean
  createdAt: string
}

export type BackendAuthUser = Pick<BackendUser, 'userId' | 'username' | 'role'> & Partial<Pick<BackendUser, 'email'>>

export type BackendLoginResult = {
  token: string
  user: BackendAuthUser
}

export type BackendFormType = {
  formTypeId: number
  formCode: string
  formTitle: string
}

export type BackendFormField = {
  fieldId: number
  formTypeId: number
  fieldName: string
  dataType: 'text' | 'number' | 'decimal' | 'date'
  isRequired: boolean
}

export type BackendFileDetail = {
  detailId?: number
  fileId?: number
  fieldId: number
  studentId: number | null
  rowNo: number
  fieldValue: string | null
  field?: BackendFormField
  student?: Pick<BackendStudent, 'studentId' | 'firstName' | 'lastName' | 'lrn'>
}

/** NestJS `files` are school-form records, not uploaded binary documents. */
export type BackendFileRecord = {
  fileId: number
  userId: number
  formTypeId: number
  schoolYear: string
  gradeLevel: string | null
  section: string | null
  createdAt: string
  updatedAt: string
  formType?: BackendFormType
  user?: BackendUser
  details?: BackendFileDetail[]
}

export type CreateBackendFileRecord = {
  formTypeId: number
  schoolYear: string
  gradeLevel?: string
  section?: string
  details: Array<{
    fieldId: number
    studentId?: number | null
    rowNo?: number
    value?: string | null
  }>
}

export type UpdateBackendFileRecord = Partial<Omit<CreateBackendFileRecord, 'formTypeId'>>

export type BackendStudent = {
  studentId: number
  lrn: string
  lastName: string
  firstName: string
  middleName: string | null
  birthDate: string
  street: string | null
  barangay: string | null
  city: string | null
  province: string | null
  genderId: number
  motherTongueId: number
  religionId: number | null
  remarkId: number | null
  [key: string]: unknown
}

export type BackendStudentPage = {
  data: BackendStudent[]
  total: number
  page: number
  limit: number
}

export type BackendActivityLog = {
  logId: number
  userId: number
  fileId: number | null
  action: 'create' | 'view' | 'edit' | 'delete'
  loggedAt: string
}

export type BackendHealth = {
  server: 'ok'
  database: 'ok'
}

export type BackendMemorandum = {
  memorandumId: number
  title: string
  date: string
  details: string | null
  createdBy: number
  creator?: Pick<BackendUser, 'userId' | 'username'>
  createdAt: string
  updatedAt: string
}

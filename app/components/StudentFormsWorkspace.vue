<script setup lang="ts">
import type { BackendFileRecord, BackendFormField, BackendFormType, BackendStudent } from '~/types/backend'
import { useWorkspaceStore } from '~/stores/workspace'

const props = defineProps<{ mode: 'students' | 'forms' }>()
const workspace = useWorkspaceStore()
const isAdmin = computed(() => workspace.isAdmin)
const api = useBackendApi()

type LookupOption = { name: string; genderId?: number; motherTongueId?: number; religionId?: number; remarkId?: number }
const students = ref<BackendStudent[]>([])
const records = ref<BackendFileRecord[]>([])
const formTypes = ref<BackendFormType[]>([])
const fields = ref<BackendFormField[]>([])
const genders = ref<LookupOption[]>([])
const tongues = ref<LookupOption[]>([])
const religions = ref<LookupOption[]>([])
const remarks = ref<LookupOption[]>([])
const search = ref('')
const recordFilters = reactive({ formType: '', schoolYear: '', gradeLevel: '', section: '' })
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')
const notice = ref('')
const studentDialogOpen = ref(false)
const pendingDeleteStudent = ref<BackendStudent | null>(null)
const deletingStudent = ref(false)
const selectedRecord = ref<BackendFileRecord | null>(null)
const studentForm = reactive({
  lrn: '', lastName: '', firstName: '', middleName: '', birthDate: '', street: '', barangay: '', city: '', province: '',
  genderId: '', motherTongueId: '', religionId: '', remarkId: '', fatherName: '', motherMaidenName: '', parentContact: '',
  guardianName: '', guardianRelationship: '', guardianContact: ''
})
const selectedFormTypeId = ref<number | null>(null)
const formRecordForm = reactive({ schoolYear: '2026-2027', gradeLevel: '', section: '', studentId: '' })
const fieldValues = reactive<Record<number, string>>({})
const fieldForm = reactive({ fieldName: '', dataType: 'text' as BackendFormField['dataType'], isRequired: false })
const today = new Date()
const maxBirthDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

const selectedFormType = computed(() => formTypes.value.find(item => item.formTypeId === selectedFormTypeId.value))
const matchingStudents = computed(() => {
  const term = search.value.trim().toLowerCase()
  if (!term) return students.value
  return students.value.filter(student => `${student.lrn} ${student.firstName} ${student.middleName || ''} ${student.lastName}`.toLowerCase().includes(term))
})
const matchingRecords = computed(() => {
  const term = search.value.trim().toLowerCase()
  return records.value.filter(record => {
    const title = record.formType?.formTitle || formTypes.value.find(type => type.formTypeId === record.formTypeId)?.formTitle || ''
    const code = record.formType?.formCode || formTypes.value.find(type => type.formTypeId === record.formTypeId)?.formCode || ''
    return !term || `${title} ${code} ${record.schoolYear} ${record.gradeLevel || ''} ${record.section || ''}`.toLowerCase().includes(term)
  })
})

function lookupId(item: LookupOption) {
  return item.genderId ?? item.motherTongueId ?? item.religionId ?? item.remarkId ?? 0
}
function showError(error: unknown, fallback: string) {
  errorMessage.value = error instanceof Error ? error.message : fallback
}
async function loadStudents() {
  errorMessage.value = ''
  loading.value = true
  try {
    const response = await api.students.list({ search: props.mode === 'students' ? search.value.trim() || undefined : undefined, page: 1, limit: 100 })
    students.value = response.data?.data || []
  } catch (error) {
    showError(error, 'Could not load students from the school server.')
  } finally {
    loading.value = false
  }
}
async function deleteStudent() {
  const student = pendingDeleteStudent.value
  if (!student || !isAdmin.value || deletingStudent.value) return
  errorMessage.value = ''
  deletingStudent.value = true
  try {
    await api.students.remove(student.studentId)
    pendingDeleteStudent.value = null
    notice.value = `Student ${student.firstName} ${student.lastName} was deleted.`
    await loadStudents()
  } catch (error) {
    showError(error, 'Could not delete this student. The server may have rejected the request.')
  } finally {
    deletingStudent.value = false
  }
}
async function loadForms() {
  errorMessage.value = ''
  loading.value = true
  try {
    const [typeResponse, recordResponse] = await Promise.all([api.formTypes.list(), api.schoolForms.list()])
    formTypes.value = typeResponse.data || []
    records.value = recordResponse.data || []
    if (!selectedFormTypeId.value && formTypes.value.length) selectedFormTypeId.value = formTypes.value[0]!.formTypeId
    if (selectedFormTypeId.value) await loadFields()
  } catch (error) {
    showError(error, 'Could not load Student Forms from the school server.')
  } finally {
    loading.value = false
  }
}
async function filterFormRecords() {
  errorMessage.value = ''
  loading.value = true
  try {
    const response = await api.schoolForms.list({
      formType: recordFilters.formType || undefined,
      schoolYear: recordFilters.schoolYear.trim() || undefined,
      gradeLevel: recordFilters.gradeLevel.trim() || undefined,
      section: recordFilters.section.trim() || undefined
    })
    records.value = response.data || []
  } catch (error) {
    showError(error, 'Could not filter Student Forms from the school server.')
  } finally {
    loading.value = false
  }
}
async function clearRecordFilters() {
  Object.assign(recordFilters, { formType: '', schoolYear: '', gradeLevel: '', section: '' })
  await filterFormRecords()
}
async function loadFields() {
  if (!selectedFormTypeId.value) { fields.value = []; return }
  try {
    const response = await api.formTypes.fields(selectedFormTypeId.value)
    fields.value = response.data || []
    for (const key of Object.keys(fieldValues)) delete fieldValues[Number(key)]
  } catch (error) {
    showError(error, 'Could not load fields for this form.')
  }
}
async function loadLookups() {
  try {
    const [genderResult, tongueResult, religionResult, remarkResult] = await Promise.all([
      api.lookups.genders(), api.lookups.motherTongues(), api.lookups.religions(), api.lookups.remarks()
    ])
    genders.value = (genderResult.data || []) as LookupOption[]
    tongues.value = (tongueResult.data || []) as LookupOption[]
    religions.value = (religionResult.data || []) as LookupOption[]
    remarks.value = (remarkResult.data || []) as LookupOption[]
  } catch (error) {
    showError(error, 'Could not load the student lookup options.')
  }
}
function openStudentDialog() {
  Object.assign(studentForm, { lrn: '', lastName: '', firstName: '', middleName: '', birthDate: '', street: '', barangay: '', city: '', province: '', genderId: '', motherTongueId: '', religionId: '', remarkId: '', fatherName: '', motherMaidenName: '', parentContact: '', guardianName: '', guardianRelationship: '', guardianContact: '' })
  errorMessage.value = ''
  studentDialogOpen.value = true
}
async function createStudent() {
  errorMessage.value = ''
  if (!/^\d{12}$/.test(studentForm.lrn)) { errorMessage.value = 'LRN must contain exactly 12 digits.'; return }
  if (!studentForm.lastName.trim() || !studentForm.firstName.trim() || !studentForm.birthDate || studentForm.birthDate > maxBirthDate) { errorMessage.value = 'Enter the student’s names and a valid birth date that is not in the future.'; return }
  if (!studentForm.genderId || !studentForm.motherTongueId) { errorMessage.value = 'Choose a gender and mother tongue.'; return }
  const parents = studentForm.fatherName || studentForm.motherMaidenName || studentForm.parentContact
    ? { fatherName: studentForm.fatherName || undefined, motherMaidenName: studentForm.motherMaidenName || undefined, contactNumber: studentForm.parentContact || undefined }
    : undefined
  const guardian = studentForm.guardianName
    ? { guardianName: studentForm.guardianName, relationship: studentForm.guardianRelationship || undefined, contactNumber: studentForm.guardianContact || undefined }
    : undefined
  saving.value = true
  try {
    await api.students.create({
      lrn: studentForm.lrn, lastName: studentForm.lastName.trim(), firstName: studentForm.firstName.trim(),
      middleName: studentForm.middleName.trim() || undefined, birthDate: studentForm.birthDate,
      street: studentForm.street.trim() || undefined, barangay: studentForm.barangay.trim() || undefined,
      city: studentForm.city.trim() || undefined, province: studentForm.province.trim() || undefined,
      genderId: Number(studentForm.genderId), motherTongueId: Number(studentForm.motherTongueId),
      religionId: studentForm.religionId ? Number(studentForm.religionId) : null,
      remarkId: studentForm.remarkId ? Number(studentForm.remarkId) : null, parents, guardian
    })
    studentDialogOpen.value = false
    notice.value = 'Student saved to the school database.'
    await loadStudents()
  } catch (error) {
    showError(error, 'Could not save the student.')
  } finally {
    saving.value = false
  }
}
async function createFormRecord() {
  errorMessage.value = ''
  const schoolYearParts = formRecordForm.schoolYear.split('-').map(Number)
  if (!selectedFormTypeId.value) { errorMessage.value = 'Choose a form type.'; return }
  if (!/^\d{4}-\d{4}$/.test(formRecordForm.schoolYear) || schoolYearParts[1] !== schoolYearParts[0]! + 1) { errorMessage.value = 'Enter consecutive years in YYYY-YYYY format, for example 2026-2027.'; return }
  if (!fields.value.length) { errorMessage.value = 'This form has no fields yet. An Admin must add form fields first.'; return }
  const needsStudent = selectedFormType.value?.formCode !== 'SF7'
  if (needsStudent && !students.value.length) { errorMessage.value = 'Add a student before creating this form record.'; return }
  if (needsStudent && !formRecordForm.studentId) { errorMessage.value = 'Choose a student for this form record.'; return }
  const missing = fields.value.find(field => field.isRequired && !fieldValues[field.fieldId]?.trim())
  if (missing) { errorMessage.value = `Complete the required field “${missing.fieldName}”.`; return }
  const invalid = fields.value.find(field => {
    const value = fieldValues[field.fieldId]?.trim() || ''
    if (!value) return false
    if (value.length > 255) return true
    if (field.dataType === 'number') return !/^\d+$/.test(value)
    if (field.dataType === 'decimal') return !/^-?\d+(\.\d+)?$/.test(value)
    if (field.dataType === 'date') return !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))
    return false
  })
  if (invalid) { errorMessage.value = `Check the value for “${invalid.fieldName}”. It must match the field type and be no longer than 255 characters.`; return }
  saving.value = true
  try {
    await api.schoolForms.create({
      formTypeId: selectedFormTypeId.value, schoolYear: formRecordForm.schoolYear,
      gradeLevel: formRecordForm.gradeLevel || undefined, section: formRecordForm.section || undefined,
      details: fields.value.map(field => ({ fieldId: field.fieldId, studentId: formRecordForm.studentId ? Number(formRecordForm.studentId) : undefined, rowNo: 1, value: fieldValues[field.fieldId] || '' }))
    })
    notice.value = `${selectedFormType.value?.formCode || 'Student form'} saved to the school database.`
    Object.assign(formRecordForm, { schoolYear: formRecordForm.schoolYear, gradeLevel: '', section: '', studentId: '' })
    await loadForms()
  } catch (error) {
    showError(error, 'Could not save the Student Form.')
  } finally {
    saving.value = false
  }
}
async function addFormField() {
  errorMessage.value = ''
  if (!selectedFormTypeId.value || !fieldForm.fieldName.trim()) { errorMessage.value = 'Choose a form and enter a field name.'; return }
  saving.value = true
  try {
    await api.formTypes.addField(selectedFormTypeId.value, { fieldName: fieldForm.fieldName.trim(), dataType: fieldForm.dataType, isRequired: fieldForm.isRequired })
    fieldForm.fieldName = ''
    fieldForm.isRequired = false
    notice.value = 'Form field added. It will appear the next time this form is opened.'
    await loadFields()
  } catch (error) {
    showError(error, 'Could not add the form field.')
  } finally {
    saving.value = false
  }
}
async function openRecord(record: BackendFileRecord) {
  errorMessage.value = ''
  try {
    const response = await api.schoolForms.get(record.fileId)
    selectedRecord.value = response.data || record
  } catch (error) {
    showError(error, 'Could not open this form record.')
  }
}

onMounted(async () => {
  if (props.mode === 'students') {
    await Promise.all([loadStudents(), loadLookups()])
  } else {
    await Promise.all([loadForms(), loadStudents()])
  }
})
</script>

<template>
  <section class="student-forms-workspace">
    <header class="workspace-heading">
      <div>
        <p class="eyebrow">Student School Forms</p>
        <h1>{{ mode === 'students' ? 'Students' : 'Student Forms' }}</h1>
        <p class="description">{{ mode === 'students' ? 'Create and find student records in the school database.' : 'Choose a DepEd form, student, and school year, then complete its configured fields.' }}</p>
      </div>
      <button v-if="mode === 'students'" class="action-button" type="button" @click="openStudentDialog">＋ Add student</button>
    </header>

    <p v-if="errorMessage" class="notice error" role="alert">{{ errorMessage }}</p>
    <p v-if="notice" class="notice success" role="status">{{ notice }} <button type="button" @click="notice=''">Dismiss</button></p>

    <template v-if="mode === 'students'">
      <div class="toolbar"><label><span class="sr-only">Search students</span><input v-model="search" placeholder="Search by student name or LRN" @keydown.enter="loadStudents"></label><button class="quiet-button" type="button" :disabled="loading" @click="loadStudents">Search</button><button class="quiet-button" type="button" :disabled="loading" @click="loadStudents">Refresh</button></div>
      <div class="table-card"><div class="table-header" :class="{ 'student-table-admin': isAdmin }"><span>Student</span><span>LRN</span><span>Birth date</span><span>Address</span><span v-if="isAdmin">Actions</span></div>
        <article v-for="student in matchingStudents" :key="student.studentId" class="table-row" :class="{ 'student-table-admin': isAdmin }"><span><strong>{{ student.lastName }}, {{ student.firstName }} {{ student.middleName || '' }}</strong></span><span>{{ student.lrn }}</span><span>{{ student.birthDate }}</span><span>{{ [student.barangay, student.city, student.province].filter(Boolean).join(', ') || '—' }}</span><span v-if="isAdmin"><button class="quiet-button delete-student-button" type="button" :disabled="loading || deletingStudent" :aria-label="`Delete ${student.firstName} ${student.lastName}`" @click="pendingDeleteStudent=student; errorMessage=''">Delete</button></span></article>
        <div v-if="!loading && !matchingStudents.length" class="empty">{{ search ? 'No students match your search.' : 'No students yet. Add a student to start building Student Forms.' }}</div>
        <div v-if="loading" class="empty">Loading students…</div>
      </div>
      <div v-if="pendingDeleteStudent" class="dialog-backdrop" @click.self="!deletingStudent && (pendingDeleteStudent=null)"><section class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="delete-student-title" aria-describedby="delete-student-description"><header><div><h2 id="delete-student-title">Delete student?</h2><p>{{ pendingDeleteStudent.lastName }}, {{ pendingDeleteStudent.firstName }} · LRN {{ pendingDeleteStudent.lrn }}</p></div><button class="quiet-button close-button" type="button" aria-label="Close" :disabled="deletingStudent" @click="pendingDeleteStudent=null">×</button></header><div class="dialog-content"><p id="delete-student-description">This permanently deletes the student profile. Existing Student Form values will remain, but will no longer be linked to this student.</p><p v-if="errorMessage" class="notice error" role="alert">{{ errorMessage }}</p></div><footer><button class="quiet-button" type="button" :disabled="deletingStudent" @click="pendingDeleteStudent=null">Cancel</button><button class="action-button delete-student-button" type="button" :disabled="deletingStudent" @click="deleteStudent">{{ deletingStudent ? 'Deleting…' : 'Delete student' }}</button></footer></section></div>
    </template>

    <template v-else>
      <div class="forms-layout">
        <section class="form-editor">
          <div class="section-title"><div><h2>Create a student form</h2><p>Each saved field is linked to the selected student and form type.</p></div></div>
          <div class="form-grid">
            <label>Form type<select v-model.number="selectedFormTypeId" @change="loadFields"><option :value="null" disabled>Select SF1–SF7</option><option v-for="type in formTypes" :key="type.formTypeId" :value="type.formTypeId">{{ type.formCode }} · {{ type.formTitle }}</option></select></label>
            <label>School year<input v-model="formRecordForm.schoolYear" placeholder="2026-2027"></label>
            <label>Grade level<input v-model="formRecordForm.gradeLevel" maxlength="20" placeholder="e.g. Grade 6"></label>
            <label>Section<input v-model="formRecordForm.section" maxlength="40" placeholder="e.g. Rizal"></label>
            <label class="wide">Student<span v-if="selectedFormType?.formCode === 'SF7'" class="field-hint">Optional for SF7 entries</span><select v-model="formRecordForm.studentId"><option value="">{{ selectedFormType?.formCode === 'SF7' ? 'No student linked' : 'Choose a student' }}</option><option v-for="student in students" :key="student.studentId" :value="String(student.studentId)">{{ student.lastName }}, {{ student.firstName }} · {{ student.lrn }}</option></select></label>
          </div>
          <div class="dynamic-fields">
            <h3>{{ selectedFormType?.formTitle || 'Form fields' }}</h3>
            <p v-if="loading">Loading fields…</p>
            <p v-else-if="!fields.length" class="empty-inline">No fields configured. {{ isAdmin ? 'Add one below.' : 'Ask an Admin to add fields.' }}</p>
            <label v-for="field in fields" :key="field.fieldId" class="dynamic-field">{{ field.fieldName }}<span v-if="field.isRequired" class="required">Required</span>
              <textarea v-if="field.dataType === 'text'" v-model="fieldValues[field.fieldId]" :required="field.isRequired" maxlength="255" rows="2" />
              <input v-else v-model="fieldValues[field.fieldId]" :required="field.isRequired" :type="field.dataType === 'date' ? 'date' : 'number'" :step="field.dataType === 'decimal' ? 'any' : '1'" :maxlength="field.dataType === 'date' ? undefined : 255">
            </label>
          </div>
          <button class="action-button" type="button" :disabled="saving || loading" @click="createFormRecord">{{ saving ? 'Saving…' : 'Save student form' }}</button>
        </section>

        <section v-if="isAdmin" class="admin-fields-card">
          <div class="section-title"><div><h2>Admin · Add form field</h2><p>New fields are stored on the server for the selected form type.</p></div></div>
          <label>Field name<input v-model="fieldForm.fieldName" maxlength="80" placeholder="e.g. Enrollment status"></label>
          <label>Data type<select v-model="fieldForm.dataType"><option value="text">Text</option><option value="number">Number</option><option value="decimal">Decimal</option><option value="date">Date</option></select></label>
          <label class="checkbox-label"><input v-model="fieldForm.isRequired" type="checkbox">Required field</label>
          <button class="quiet-button" type="button" :disabled="saving || !selectedFormTypeId" @click="addFormField">Add field to {{ selectedFormType?.formCode || 'form' }}</button>
        </section>
      </div>

      <section class="records-section">
        <div class="section-title"><div><h2>Saved Student Forms</h2><p>Records returned by the school API.</p></div><label class="record-search"><span class="sr-only">Search forms</span><input v-model="search" placeholder="Search form, year, grade, section"></label></div>
        <div class="record-filters" aria-label="Filter Student Forms from the school API">
          <label>Form type<select v-model="recordFilters.formType"><option value="">All forms</option><option v-for="type in formTypes" :key="type.formTypeId" :value="type.formCode">{{ type.formCode }} · {{ type.formTitle }}</option></select></label>
          <label>School year<input v-model="recordFilters.schoolYear" placeholder="e.g. 2026-2027" @keydown.enter="filterFormRecords"></label>
          <label>Grade level<input v-model="recordFilters.gradeLevel" placeholder="e.g. Grade 6" @keydown.enter="filterFormRecords"></label>
          <label>Section<input v-model="recordFilters.section" placeholder="e.g. Rizal" @keydown.enter="filterFormRecords"></label>
          <div class="record-filter-actions"><button class="action-button" type="button" :disabled="loading" @click="filterFormRecords">{{ loading ? 'Loading…' : 'Filter' }}</button><button class="quiet-button" type="button" :disabled="loading" @click="clearRecordFilters">Clear</button></div>
        </div>
        <div class="table-card"><div class="table-header form-record-header"><span>Form</span><span>School year</span><span>Grade / section</span><span>Details</span><span></span></div>
          <article v-for="record in matchingRecords" :key="record.fileId" class="table-row form-record-row"><span><strong>{{ record.formType?.formCode || formTypes.find(type => type.formTypeId === record.formTypeId)?.formCode || 'Student form' }}</strong><small>{{ record.formType?.formTitle || formTypes.find(type => type.formTypeId === record.formTypeId)?.formTitle }}</small></span><span>{{ record.schoolYear }}</span><span>{{ [record.gradeLevel, record.section].filter(Boolean).join(' · ') || '—' }}</span><span>{{ record.details?.length ?? '—' }}</span><button class="text-button" type="button" @click="openRecord(record)">View</button></article>
          <div v-if="loading" class="empty">Loading Student Forms…</div>
          <div v-else-if="!matchingRecords.length" class="empty">No saved Student Forms yet.</div>
        </div>
      </section>
    </template>

    <div v-if="studentDialogOpen" class="dialog-backdrop" @click.self="studentDialogOpen=false">
      <form class="dialog" @submit.prevent="createStudent">
        <header><div><h2>Add student</h2><p>Student profile fields are saved directly to the school database.</p></div><button class="close-button" type="button" aria-label="Close" @click="studentDialogOpen=false">×</button></header>
        <div class="dialog-content">
          <div class="form-grid">
            <label>LRN (12 digits) *<input v-model="studentForm.lrn" inputmode="numeric" maxlength="12" pattern="\d{12}" required></label>
            <label>Last name *<input v-model="studentForm.lastName" maxlength="50" required></label>
            <label>First name *<input v-model="studentForm.firstName" maxlength="50" required></label>
            <label>Middle name<input v-model="studentForm.middleName" maxlength="50"></label>
            <label>Birth date *<input v-model="studentForm.birthDate" type="date" :max="maxBirthDate" required></label>
            <label>Gender *<select v-model="studentForm.genderId" required><option value="">Choose</option><option v-for="item in genders" :key="lookupId(item)" :value="String(lookupId(item))">{{ item.name }}</option></select></label>
            <label>Mother tongue *<select v-model="studentForm.motherTongueId" required><option value="">Choose</option><option v-for="item in tongues" :key="lookupId(item)" :value="String(lookupId(item))">{{ item.name }}</option></select></label>
            <label>Religion<select v-model="studentForm.religionId"><option value="">Not specified</option><option v-for="item in religions" :key="lookupId(item)" :value="String(lookupId(item))">{{ item.name }}</option></select></label>
            <label>Remark<select v-model="studentForm.remarkId"><option value="">Not specified</option><option v-for="item in remarks" :key="lookupId(item)" :value="String(lookupId(item))">{{ item.name }}</option></select></label>
            <label>Street<input v-model="studentForm.street" maxlength="100"></label><label>Barangay<input v-model="studentForm.barangay" maxlength="60"></label><label>City<input v-model="studentForm.city" maxlength="60"></label><label>Province<input v-model="studentForm.province" maxlength="60"></label>
            <label>Father's name<input v-model="studentForm.fatherName" maxlength="120"></label><label>Mother's maiden name<input v-model="studentForm.motherMaidenName" maxlength="120"></label><label>Parent contact<input v-model="studentForm.parentContact" maxlength="20"></label>
            <label>Guardian name<input v-model="studentForm.guardianName" maxlength="120"></label><label>Relationship<input v-model="studentForm.guardianRelationship" maxlength="40"></label><label>Guardian contact<input v-model="studentForm.guardianContact" maxlength="20"></label>
          </div>
          <p v-if="errorMessage" class="notice error" role="alert">{{ errorMessage }}</p>
        </div>
        <footer><span>Student records are shared through the backend.</span><button class="quiet-button" type="button" @click="studentDialogOpen=false">Cancel</button><button class="action-button" type="submit" :disabled="saving">{{ saving ? 'Saving…' : 'Save student' }}</button></footer>
      </form>
    </div>

    <div v-if="selectedRecord" class="dialog-backdrop" @click.self="selectedRecord=null"><section class="dialog record-dialog"><header><div><h2>{{ selectedRecord.formType?.formTitle || 'Student Form details' }}</h2><p>{{ selectedRecord.schoolYear }} · {{ [selectedRecord.gradeLevel, selectedRecord.section].filter(Boolean).join(' · ') }}</p></div><button class="close-button" type="button" aria-label="Close" @click="selectedRecord=null">×</button></header><div class="dialog-content"><article v-for="detail in selectedRecord.details || []" :key="detail.detailId || `${detail.fieldId}-${detail.studentId}`" class="detail-row"><span>{{ detail.field?.fieldName || `Field ${detail.fieldId}` }}</span><strong>{{ detail.fieldValue || '—' }}</strong><small v-if="detail.student">{{ detail.student.firstName }} {{ detail.student.lastName }}</small></article><p v-if="!selectedRecord.details?.length" class="empty">This record has no saved field details.</p></div></section></div>
  </section>
</template>

<style scoped>
:global(.student-record-view .search-wrap),:global(.student-record-view .calendar-preview-row){display:none!important}
.student-forms-workspace{display:grid;gap:22px;color:var(--tx)}.workspace-heading,.section-title{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.workspace-heading h1{margin:2px 0 4px;font-size:30px;font-weight:550;letter-spacing:-.025em}.eyebrow{color:var(--pr);font-size:11px;font-weight:700;letter-spacing:.1em;text-transform:uppercase}.description,.section-title p{margin:0;color:var(--mt);font-size:13px}.section-title h2{margin:0 0 4px;font-size:17px;font-weight:600}.action-button,.quiet-button,.text-button,.close-button{min-height:38px;padding:8px 13px;border:1px solid var(--bd);border-radius:8px;background:var(--sf);color:var(--tx);font-weight:550;cursor:pointer}.action-button{border-color:var(--pr);background:var(--pr);color:#fff}.quiet-button:hover,.text-button:hover{border-color:var(--pr);color:var(--pr)}button:disabled{opacity:.55;cursor:not-allowed}.toolbar{display:flex;gap:8px}.toolbar label{flex:1}.toolbar input,.record-search input,.form-grid input,.form-grid select,.admin-fields-card input,.admin-fields-card select,.dynamic-field input,.dynamic-field textarea{width:100%;min-height:40px;padding:8px 10px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--tx)}.table-card,.form-editor,.admin-fields-card{overflow:hidden;border:1px solid var(--bd);border-radius:12px;background:var(--sf)}.table-header,.table-row{display:grid;grid-template-columns:1.5fr 1fr 1fr 1.5fr;align-items:center;gap:12px;padding:12px 15px}.table-header{background:var(--hl);color:var(--mt);font-size:11px;font-weight:650;text-transform:uppercase}.table-row{min-height:58px;border-top:1px solid var(--bd);font-size:13px}.table-row strong{font-weight:600}.forms-layout{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(230px,.7fr);gap:16px;align-items:start}.form-editor,.admin-fields-card{padding:18px}.form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0}.form-grid label,.admin-fields-card>label{display:grid;gap:6px;color:var(--mt);font-size:12px;font-weight:550}.form-grid .wide{grid-column:1/-1}.field-hint{color:var(--mt);font-size:11px;font-weight:400}.dynamic-fields{display:grid;gap:10px;margin:20px 0}.dynamic-fields h3{margin:0;font-size:14px}.dynamic-field{display:grid;gap:6px;color:var(--tx);font-size:12px;font-weight:550}.required{margin-left:5px;color:#ad3b32;font-size:10px;font-weight:500}.dynamic-field textarea{resize:vertical}.empty-inline{margin:0;color:var(--mt);font-size:13px}.admin-fields-card{display:grid;gap:14px}.checkbox-label{display:flex;align-items:center;gap:8px;color:var(--mt);font-size:12px}.checkbox-label input{width:auto}.records-section{display:grid;gap:12px}.record-search{width:min(300px,100%)}.form-record-header,.form-record-row{grid-template-columns:1.2fr 1fr 1.2fr .6fr auto}.form-record-row>span:first-child{display:grid;gap:3px}.form-record-row small{color:var(--mt);font-size:11px}.text-button{min-height:30px;padding:5px 10px;color:var(--pr)}.notice{padding:10px 13px;border-radius:8px;font-size:13px}.notice.error{background:var(--dt);color:var(--dn)}.notice.success{display:flex;justify-content:space-between;background:var(--pt);color:var(--pr)}.notice button{border:0;background:transparent;color:inherit;text-decoration:underline;cursor:pointer}.empty{padding:28px;color:var(--mt);text-align:center;font-size:13px}.dialog-backdrop{position:fixed;z-index:50;inset:0;display:grid;place-items:center;padding:16px;background:rgba(10,18,14,.5)}.dialog{width:min(720px,100%);max-height:min(92vh,900px);display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--bd);border-radius:14px;background:var(--sf);box-shadow:0 20px 50px #0003}.dialog header,.dialog footer{display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid var(--bd)}.dialog header>div{flex:1}.dialog header h2{margin:0;font-size:20px}.dialog header p{margin:4px 0 0;color:var(--mt);font-size:12px}.dialog footer{justify-content:flex-end;border-top:1px solid var(--bd);border-bottom:0}.dialog footer span{flex:1;color:var(--mt);font-size:11px}.dialog-content{overflow:auto;padding:8px 20px 20px}.close-button{min-width:34px;min-height:34px;padding:0;font-size:22px}.record-dialog{width:min(600px,100%)}.detail-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 0;border-bottom:1px solid var(--bd);font-size:13px}.detail-row>span,.detail-row small{color:var(--mt)}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}@media(max-width:760px){.forms-layout{grid-template-columns:1fr}.table-header,.table-row{grid-template-columns:1fr 1fr}.table-header span:nth-child(n+3),.table-row>span:nth-child(n+3){display:none}.form-record-header,.form-record-row{grid-template-columns:1fr 1fr auto}.form-record-header span:nth-child(3),.form-record-row>span:nth-child(3){display:none}.workspace-heading h1{font-size:24px}.dialog footer{flex-wrap:wrap}.dialog footer span{flex-basis:100%}}@media(max-width:520px){.form-grid{grid-template-columns:1fr}.form-grid .wide{grid-column:auto}.toolbar{flex-wrap:wrap}.toolbar label{flex-basis:100%}.workspace-heading{align-items:flex-start;flex-direction:column}}
.record-filters{display:grid;grid-template-columns:repeat(4,minmax(120px,1fr)) auto;align-items:end;gap:10px;padding:12px;border:1px solid var(--bd);border-radius:10px;background:var(--sf)}.record-filters label{display:grid;gap:5px;color:var(--mt);font-size:11px;font-weight:600}.record-filters input,.record-filters select{width:100%;min-height:40px;padding:8px 10px;border:1px solid var(--bd);border-radius:8px;background:var(--bg);color:var(--tx)}.record-filter-actions{display:flex;gap:7px}.record-filter-actions button{min-height:40px;padding:7px 11px}@media(max-width:900px){.record-filters{grid-template-columns:repeat(2,minmax(0,1fr))}.record-filter-actions{grid-column:1/-1}}@media(max-width:520px){.record-filters{grid-template-columns:1fr}}
.student-table-admin{grid-template-columns:1.5fr 1fr 1fr 1.5fr auto}.delete-student-button{border-color:#b42318;color:#b42318}.delete-student-button:hover{background:#fff0f0;border-color:#b42318;color:#b42318}.dialog footer .delete-student-button{background:#b42318;color:#fff}.dialog footer .delete-student-button:hover{background:#941b1b;color:#fff}@media(max-width:760px){.table-header.student-table-admin,.table-row.student-table-admin{grid-template-columns:minmax(0,1fr) auto}.student-table-admin span:nth-child(2){display:none}.student-table-admin span:last-child{display:block}}</style>

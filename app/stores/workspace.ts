import { defineStore } from 'pinia'

export type FileType = 'pdf' | 'docx' | 'xlsx'
export type View = 'all' | 'recent' | 'starred' | 'trash' | 'students' | 'studentForms' | 'accounts' | 'calendar' | 'analytics' | 'help' | 'settings'
export type AccountStatus = 'pending' | 'active' | 'inactive' | 'denied'
export type SchoolFile = { id: string; name: string; type: FileType; folder: number; year: string; description: string; keywords: string; size: number; modifiedAt: number; uploadedBy: string; starred: boolean; trashed: boolean; attachmentName?: string }
export type SchoolAccount = { id: string; name: string; username: string; salt: string; hash: string; role: 'admin' | 'teacher'; status: AccountStatus; createdAt: number }
export type Memo = { id: string; title: string; date: string; details: string; creatorId?: string }

export const DEFAULT_FOLDERS: [string, string][] = [
  ['School Form 1','School register'],['School Form 2','Daily attendance'],['School Form 3','Books issued & returned'],
  ['School Form 4','Monthly movement'],['School Form 5','Promotion & proficiency'],['School Form 6','Promotion summary'],
  ['School Form 7','Personnel assignment'],['Form 137','Permanent record templates'],['Administrative Records','Memos & school reports']
]

export const useWorkspaceStore = defineStore('workspace', {
  state: () => ({
    files: [] as SchoolFile[],
    accounts: [] as SchoolAccount[],
    memos: [] as Memo[],
    signedInUser: null as SchoolAccount | null,
    customFolders: [] as [string, string][],
    currentView: 'all' as View,
    query: '',
    typeFilter: '' as FileType | '',
    sortBy: 'modified' as 'modified' | 'name' | 'size',
    displayMode: 'list' as 'list' | 'tiles',
    activeFolder: null as number | null,
    theme: 'light' as 'light' | 'dark'
  }),
  getters: {
    isAdmin: (state) => state.signedInUser?.role === 'admin',
    defaultFolderCount: () => DEFAULT_FOLDERS.length,
    allFolders: (state): [string, string][] => [...DEFAULT_FOLDERS, ...state.customFolders],
    pendingAccounts: (state) => state.accounts.filter(account => account.status === 'pending'),
    activeAccounts: (state) => state.accounts.filter(account => account.status === 'active'),
    deniedAccounts: (state) => state.accounts.filter(account => account.status === 'denied'),
    visiblePendingAccounts(state): SchoolAccount[] { return filterAccounts(state.accounts.filter(account => account.status === 'pending'), state.query) },
    visibleActiveAccounts(state): SchoolAccount[] { return filterAccounts(state.accounts.filter(account => account.status === 'active'), state.query) },
    visibleDeniedAccounts(state): SchoolAccount[] { return filterAccounts(state.accounts.filter(account => account.status === 'denied'), state.query) },
    filteredFiles(state): SchoolFile[] {
      const folderNames = [...DEFAULT_FOLDERS, ...state.customFolders]
      let rows = state.files.filter(file => {
        if (state.currentView === 'trash' ? !file.trashed : file.trashed) return false
        if (state.currentView === 'starred' && !file.starred) return false
        if (state.currentView === 'all' && state.activeFolder !== null && file.folder !== state.activeFolder) return false
        if (state.typeFilter && file.type !== state.typeFilter) return false
        const term = state.currentView === 'analytics' ? state.query.trim().toLowerCase() : ''
        return `${file.name} ${file.type} ${folderNames[file.folder]?.[0] || 'Unsorted'} ${file.keywords} ${file.description} ${file.year} ${file.uploadedBy}`.toLowerCase().includes(term)
      })
      rows = rows.sort(state.sortBy === 'name' ? (a,b) => a.name.localeCompare(b.name) : state.sortBy === 'size' ? (a,b) => b.size-a.size : (a,b) => b.modifiedAt-a.modifiedAt)
      return state.currentView === 'recent' ? rows.slice(0, 10) : rows
    },
    searchFileResults(state): SchoolFile[] {
      const term = state.query.trim().toLowerCase()
      if (!term) return []
      const folderNames = [...DEFAULT_FOLDERS, ...state.customFolders]
      return state.files.filter(file => (state.currentView === 'trash' ? file.trashed : !file.trashed) && (state.currentView !== 'starred' || file.starred) && `${file.name} ${file.type} ${folderNames[file.folder]?.[0] || 'Unsorted'} ${file.keywords} ${file.description} ${file.year} ${file.uploadedBy}`.toLowerCase().includes(term)).sort((a,b) => b.modifiedAt-a.modifiedAt).slice(0, 8)
    },
    searchMemoResults(state): Memo[] {
      const term = state.query.trim().toLowerCase()
      return term ? state.memos.filter(memo => `${memo.title} ${memo.details} ${memo.date}`.toLowerCase().includes(term)).sort((a,b) => a.date.localeCompare(b.date)).slice(0, 6) : []
    }
  },
  actions: {
    selectView(view: View) { this.currentView = view; this.activeFolder = null },
    selectFolder(index: number) { this.currentView = 'all'; this.activeFolder = this.activeFolder === index ? null : index },
    clearFileFilters() { this.currentView = 'all'; this.activeFolder = null; this.query = ''; this.typeFilter = '' },
    addCustomFolder(folder: [string, string]) { this.customFolders.push(folder); return this.allFolders.length - 1 },
    removeCustomFolder(index: number) {
      if (index < DEFAULT_FOLDERS.length) return null
      const customIndex = index - DEFAULT_FOLDERS.length
      if (customIndex < 0 || customIndex >= this.customFolders.length) return null
      const name = this.customFolders[customIndex]![0]
      const movedFiles = this.files.filter(file => file.folder === index).length
      this.files = this.files.map(file => file.folder === index ? { ...file, folder: DEFAULT_FOLDERS.length - 1 } : file.folder > index ? { ...file, folder: file.folder - 1 } : file)
      this.customFolders.splice(customIndex, 1)
      if (this.activeFolder === index) { this.activeFolder = null; this.currentView = 'all' }
      else if (this.activeFolder !== null && this.activeFolder > index) this.activeFolder--
      return { name, movedFiles }
    }
  }
})

function filterAccounts(accounts: SchoolAccount[], query: string): SchoolAccount[] {
  const term = query.trim().toLowerCase()
  return accounts.filter(account => `${account.name} ${account.username} ${account.role} ${account.status}`.toLowerCase().includes(term))
}

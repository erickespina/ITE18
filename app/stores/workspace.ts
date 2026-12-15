import { defineStore } from 'pinia'

export type FileType = 'pdf' | 'docx' | 'xlsx'
export type View = 'all' | 'recent' | 'starred' | 'trash' | 'students' | 'studentForms' | 'accounts' | 'calendar' | 'analytics' | 'help' | 'settings'
export type AccountStatus = 'pending' | 'active' | 'inactive' | 'denied'
export type SchoolFile = { id: string; name: string; type: FileType; folder: number; year: string; description: string; keywords: string; size: number; modifiedAt: number; uploadedBy: string; starred: boolean; trashed: boolean; attachmentName?: string }
export type SchoolAccount = { id: string; name: string; username: string; salt: string; hash: string; role: 'admin' | 'teacher'; status: AccountStatus; createdAt: number }
export type Memo = { id: string; title: string; date: string; details: string; creatorId?: string }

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
  })
})

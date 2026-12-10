# Northfield School Files

A Nuxt recreation of the Northfield Community School file management prototype.

## Run

```powershell
pnpm install
pnpm dev
```

Open http://localhost:3000 and leave the terminal running while using the app.

## Included features

- Green and white light theme with a saved dark mode toggle.
- Live search across files, memorandum titles/details, and account names/usernames. File search also works in Trash.
- Bulk upload for PDF, DOCX, and XLSX files up to 20 MB each; select files to download their attachments, with a CSV export for sample records.
- Calendar for adding and managing memorandum reminders.
- File insights with charts by folder and file type; charts respond to current search and file type filters.
- File add, edit, star, delete, restore, sort, and filter actions; local demo sign-up and admin account approval.

The interaction uses clear labels, keyboard focus states, simple feedback, and reversible actions where available, guided by the principles in ISO 9241-110:2020. This is a design reference, not a claim of formal standards compliance.

The app stores demo accounts, file details, uploads, theme, and memorandum reminders only in the current browser. It has no server or shared account system. Use made-up demo details; do not enter real passwords or private student information. Sample file rows do not include document attachments.

## Backend integration scaffold

The frontend includes an opt-in typed Laravel API client and a proposed route/data contract in `BACKEND_INTEGRATION.md`. No backend routes or database code are included, and the UI continues to use browser storage until the backend team confirms the contract and the Vue screens are explicitly wired to it. Set `NUXT_PUBLIC_API_BASE` and `NUXT_PUBLIC_API_PREFIX` in a local `.env` only when the API is ready. See `.env.example` for the local URL format.

## Production build

```powershell
pnpm build
pnpm preview
```

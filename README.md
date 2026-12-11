# Northfield School Files

A Nuxt recreation of the Northfield Community School prototype, titled **Student School Forms File Management System**.

## Run

```cmd
cd /d "C:\Codex\ITE18\Final\Projects\student-components-configured"
run-dev.cmd
```

This copy already has its dependencies installed. The launcher runs Nuxt directly, so `pnpm` does not need to be added to Command Prompt's PATH. Open http://localhost:3000 and leave the terminal running while using the app.

If Nuxt reports that port 3000 is occupied and switches to 3001, stop the other local frontend with Ctrl+C in its terminal, then run `run-dev.cmd` again. Port 3001 is reserved here for the NestJS API.

If dependencies are missing, install pnpm first, then run `pnpm install` and `pnpm dev` from this folder.

## Included features

- Green and white light theme with a saved dark mode toggle.
- Live search across files, memorandum titles/details, and account names/usernames. File search also works in Trash.
- Bulk upload for PDF, DOCX, and XLSX files up to 20 MB each; select files to download their attachments, with a CSV export for sample records.
- Calendar for adding and managing memorandum reminders.
- File insights with charts by folder and file type; charts respond to current search and file type filters.
- File add, edit, star, delete, restore, sort, and filter actions; local demo sign-up and admin account approval.
- Server-backed Students and Student Forms screens: add student profiles, create SF1–SF7 form records from backend-configured fields, and let Admins add fields for a form type.

The interaction uses clear labels, keyboard focus states, simple feedback, and reversible actions where available, guided by the principles in ISO 9241-110:2020. This is a design reference, not a claim of formal standards compliance.

In browser-demo mode, accounts, uploaded files, theme, and memorandum reminders are stored only in the current browser. Sign-in, student profiles, and Student Forms use the configured NestJS API. Use made-up demo details; do not enter real passwords or private student information into the browser-only demo. Sample file rows do not include document attachments.

## Backend integration scaffold

The app connects sign-in, session restore, password changes, Admin user management, student records, and structured Student Forms to the deployed NestJS API. The separate uploaded-document manager, folders, memoranda, Trash, and charts remain browser-local because the backend does not expose matching endpoints. See `BACKEND_INTEGRATION.md` for CORS settings and API gaps. The API origin defaults to `https://ite-18-backend.onrender.com`; set `NUXT_PUBLIC_API_BASE=` in `.env` to use the browser-only demo, or set it to `http://127.0.0.1:3001` for a local backend.

The `.env` file in this copy points at `http://127.0.0.1:3001/api`. Start the NestJS API on port 3001 and allow the Nuxt origin `http://localhost:3000` in its CORS configuration for server-backed features to work.

If the backend team has deployed the API, replace `NUXT_PUBLIC_API_BASE` in this copy's `.env` with their public API host (without `/api`), keep `NUXT_PUBLIC_API_PREFIX=/api`, and restart Nuxt. The deployed backend must allow the exact frontend origin Nuxt prints in its CORS settings. See `BACKEND_INTEGRATION.md` for details.

## Production build

```powershell
pnpm build
pnpm preview
```

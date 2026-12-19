# Project handoff

Updated: 2026-12-14 (Asia/Singapore)

Keep this file as the running handoff for the Northfield School Files final project. At the end of future work sessions, add a dated entry with what changed, what was verified, current Git state, and the next useful steps.

## Project location and purpose

- Project: `C:\Codex\ITE18\Final\Projects\student-components-configured`
- App: Northfield School Files, a Nuxt 4 / Vue 3 frontend integrated with the sibling NestJS API for sign-in, students, Student Forms, and memorandums.
- Main interface: `app/pages/index.vue`; global styles: `app/assets/css/main.css`; project guidance: `Teach_Rec.txt`; setup and limitations: `README.md`.
- Uploaded documents, folders, Trash, and file metadata remain browser-local. Student profiles, Student Form records, user accounts, and memorandums use the configured backend. Existing databases need the documented schema migrations before new backend features can work.

## Current configured checkout status (2026-12-14)

- This handoff belongs to branch `student-components-configured-v2` in `student-components-configured`; its checked-out base is `bcc41cc` (`Show saved student forms in folders`). The branch tracks `origin/student-components-configured-v2` at `https://github.com/erickespina/ITE18.git`.
- Local frontend changes are uncommitted and unpushed: `app/pages/index.vue`, `app/components/StudentFormsWorkspace.vue`, `app/types/backend.ts`, `app/utils/backend-api.ts`, `README.md`, and `BACKEND_INTEGRATION.md`.
- The sibling backend source at `C:\Codex\ITE18\Final\Projects\ite_18_backend-main\ite_18_backend-main` has local account-activation changes and is not a Git checkout in this workspace. No code has been deployed.
- Recent local changes: removed seeded file demo rows and filter their nine legacy IDs from browser storage; restored rendering of the counted file rows; restricted the memo preview to file views; changed Files by type to horizontal bars; added an Admin-only student-delete control; added Admin account deactivate/reactivate controls and backend support.
- Before account activation works against the deployed API, apply `database/migrations/2026-12-14-user-activation.sql` to its existing database, deploy the updated NestJS API, and deploy the frontend. Current accounts default to active; the backend blocks self-deactivation, last-active-Admin deactivation, inactive login, and inactive sessions.
- `git diff --check` passed for the frontend checkout. No build or automated tests were run for these recent changes.

## Current product behavior

- Light and Dark are the only workspace modes. Light is the default. The separate Orange theme was removed; orange remains only as a chart accent from the earlier chart-color request.
- The workspace includes file search, file type filtering, sorting, List/Tiles view, folders, uploads/downloads, bulk actions, Trash, a memo calendar with upcoming events, charts, Help, and Settings.
- The Accounts page is admin-only and groups accounts as Pending approval, Active, Inactive, and Denied requests. Pending requests can be approved as Teacher or Admin, or denied; denied requests can be returned to Pending approval.
- The first account created becomes the Admin only as a local demo bootstrap. Later registration forms accept a school email and submit a pending request without a role picker. An existing Admin assigns Teacher or Admin during review. There is no Student role in the current app.
- The login form has no Teacher/Admin selector. Sign-in finds the account by email and uses its saved role for access; users do not choose or gain a role on the login screen.
- Demo passwords are hashed in the browser, but browser storage and client-side checks do not provide production security. Never use real passwords or sensitive student records in this demo.

## Historical project history (predecessor `student-components` copy)

- The local project folder was initialized as a Git repository on branch `main` and connected to `https://github.com/erickespina/ITE18.git`.
- Initial commit pushed: `24d2f92` — `Initialize Northfield school files app`.
- The initial push contained the project source, `Teach_Rec.txt`, README, and lockfile. `.gitignore` excludes `node_modules`, `.nuxt`, `.output`, `.env`, and log files.
- Accounts flow was manually exercised in an isolated copy on port 3001: a first Admin account was created, a Teacher request appeared as pending, Admin approval removed it from the pending group, and the Teacher could sign in. The port 3001 server was stopped afterward; the normal app on port 3000 was not altered by that test.
- A Nuxt production build completed successfully after the account role selector and request classification changes. No automated test suite is configured in `package.json`.
- The GitHub repository shown in the user's screenshot is private. The successful initial push set `origin/main` as the upstream.

## Running the app

From the project directory, install dependencies and start the development server:

```powershell
pnpm install
pnpm run dev
```

Then open `http://localhost:3000`. If PowerShell or Command Prompt says `pnpm` is not recognized, install/enable pnpm for the installed Node.js setup first. Keep the terminal running while using the app.

Production build and preview:

```powershell
pnpm run build
pnpm run preview
```

## Open follow-up

The registration flow currently checks email format only. A real backend should verify a school-issued address or invitation against the school's staff/student records, determine the role from trusted records, require any needed Admin approval, and enforce permissions server-side. Do not trust a role selected by a registrant or promote the first public registrant to Admin in production. OWASP recommends deny-by-default authorization and permission checks on every server request; NIST describes identity proofing before enrollment. References: [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [NIST SP 800-63A-4](https://csrc.nist.gov/pubs/sp/800/63/A/4/final).

The user also wants stronger verification that an Admin is the person signing in or approving/denying requests. They asked about an Admin ID, PIN, or two-step verification. The recommendation already discussed was:

1. A static ID is weak if guessable or shared; a static PIN is also reusable and can be copied.
2. A real second factor should use an authenticator app or verified delivery channel and requires backend support.
3. For a classroom demo, an Admin verification-code screen can illustrate the flow, but it must be described as a demo control because the app has no backend and browser storage can be changed by the user.

Before implementation, decide whether to build a browser-only demonstration or add a real backend-based second factor. In a production backend, seed the first Admin through a trusted setup process, rather than public first-sign-up.

## Session log

### 2026-12-10 — Git initialization and first push

- Confirmed the project folder had no Git repository and the screenshot showed the private `erickespina/ITE18` repository in its empty state.
- Initialized Git inside `student-components` only, used `main`, configured the local commit identity from the connected GitHub profile, added the GitHub repository as `origin`, and checked staged files.
- Committed the 20 project files as `24d2f92` and pushed `main` to GitHub. The local branch tracks `origin/main` and was clean after the push.
- No parent course folders or dependency/build directories were included.

### 2026-12-10 — Accounts and sign-in requirements

- Clarified that the first created account is the Admin and should decide whether later account requests are approved or denied.
- Added Teacher/Admin choices to sign-in. The choice is checked against the account's stored role and does not elevate privileges.
- Grouped accounts by Pending approval, Active, Inactive, and Denied. Admins can approve, deny, deactivate/reactivate, and reconsider denied requests.
- `pnpm.cmd exec nuxt build` completed successfully. The manual Accounts workflow had been exercised separately in an isolated browser origin.
- Next security-related work is the Admin verification idea described under Open follow-up.

### 2026-12-10 — Safer account registration

- Researched OWASP authorization/authentication guidance and NIST identity proofing and enrollment guidance. A public sign-up role picker does not prove that a registrant is a student, teacher, or Admin; role assignment must come from trusted school records and server-side authorization.
- Changed sign-up to request a school account using a school email. The registrant cannot select or grant a role. Requests remain pending for Admin review.
- Updated the Admin review screen to allow an existing Admin to approve a pending request as Teacher or Admin, or deny it. The Admin should verify the request against school records before approval.
- The first account still becomes Admin only in this browser-only demo. The backend should seed the production Admin through a trusted setup process. Student accounts are not supported by the current frontend.
- No build or UI test was run for these latest registration changes. Current Git state at handoff: `app/pages/index.vue` modified; `HANDOFF.md` untracked; the prior commit `24d2f92` remains pushed to `origin/main`.
### 2026-12-10 — Registration form spacing

- Fixed the registration helper text overlapping the password label by removing its negative top margin and giving it normal spacing below the school-email field.
- No build or browser visual check was run for this small CSS adjustment.
- Git state remains local and unpushed: `app/pages/index.vue` modified; `HANDOFF.md` untracked.

### 2026-12-10 — Registration success and login handoff

- Fixed registration so creating the first Admin account no longer starts a signed-in session or opens the workspace automatically.
- After successful registration, the app returns to the login form, prefills the new email and correct account type, clears the password field, and shows a success notice asking the user to sign in.
- Subsequent account requests now return to login with a clear message that the request is pending Admin review.
- Existing role/status rules are unchanged: the first demo account is Admin and active; later requests are Teacher and pending.
- No test/build run was requested. Change is local and unpushed.

### 2026-12-10 — Laravel ERD review

- Reviewed the newly modified `C:\Codex\ITE18\Final\Projects\Untitled-1.pdf` (3 pages, ERD on pages 1–2 and enums on page 3; last modified Dec 10, 2026).
- ERD tables: `users`, `files`, `activity_logs`, `form_types`, `form_fields`, `file_details`, `student`, `parents`, `guardian`, `gender`, `mother_tongue`, `religion`, and `remarks`. Enums shown include user role (admin/teacher), form field data type, and log action (create/view/edit/delete).
- Reuse: `users` is for login identities/roles; `files` is the document metadata record; `form_types` and `form_fields` describe form templates; `file_details` stores per-row/per-student field values; lookup tables support normalized student profile fields; `activity_logs` records user/file actions. Charts should aggregate existing `files` and/or `file_details`; bulk upload/download/delete operate on selected `files` records and need no dedicated bulk table.
- Missing for the current frontend: a `memos` table for shared, persistent memorandum schedule; a `folders` table and `files.folder_id` for named folders and folder creation. Add `users.status` and review fields (e.g. `approved_by`, `approved_at`) or a separate `account_requests` table for pending/approved/denied registration. A separate request table is useful if request history or repeat applications must be retained.
- `files` currently has no original filename, storage path/key, file format/MIME type, size, or soft-delete timestamp; add metadata as needed. Keep document bytes in file/object storage and store the path/key in SQL. A trash view can reuse `files.deleted_at`; it does not need a separate trash table. If starred state is personal, use a user-file preference/join table; if global, an `is_starred` column is enough.
- `activity_logs` can record each affected file for bulk operations. Extend log actions for downloads; optionally add a nullable batch identifier if the backend needs to group entries from one bulk operation.
- No schema/code changes or tests were made as part of this review.

### 2026-12-10 — Database additions list for backend discussion

Recommended schema work based on the current frontend:

1. **Add `folders`** — `folder_id` primary key, `name`, optional `parent_folder_id`, `created_by` (FK to users), and timestamps. Needed because users can create and organize folders; the current `files` table has no folder relationship. Add `files.folder_id` as an FK to this table.
2. **Add `memos`** — `memo_id` primary key, `title`, `scheduled_at` (or `memo_date`), `details`, `created_by` (FK to users), and timestamps. Needed to persist memorandum calendar items and show the same schedule to different users/devices. Optional audience/school-year fields can be added if memos are scoped.
3. **Extend `users` for account review** — add `status` (pending/active/inactive/denied), `reviewed_by` (FK to users), and `reviewed_at`; optionally add a review note. Needed to persist pending teacher/Admin account requests and approvals. A separate `account_requests` table is only needed if retaining request history, multiple applications, or request-specific fields separately from the user account. Seed the first production Admin through trusted setup, rather than public first-registration.
4. **Extend `files` metadata** — keep the existing file ownership (`user_id`) and form type, and add `original_filename`, `storage_key`/path, `mime_type` or extension, `size_bytes`, and `folder_id`. Needed to find, filter, preview/download, and organize uploaded files. Store the binary in file/object storage; keep the storage key in SQL.
5. **Extend `files` for Trash/restore** — add nullable `deleted_at` and optionally `deleted_by` (FK to users). Needed to hide and restore deleted items without a separate trash table; permanent purge can remove the row and stored binary later.
6. **Extend `activity_logs`** — add `download` to the action enum. Optional `batch_id` can group logs from one bulk operation. Needed only for auditing downloads/bulk operations; bulk upload/download/delete still use `files` and do not need a dedicated bulk-actions table.
7. **Starred files: conditional** — if starred status is shared, add `is_starred` to `files`; if each user has their own starred list, add a `user_file_preferences` join table (`user_id`, `file_id`, `is_starred`). Needed only if the frontend's star action should persist in the backend.

Reuse existing `form_types` and `form_fields` to define form templates; `file_details` stores per-file/student field values; `student` and its parent/guardian/lookups store student data. Graphs should query/aggregate these existing tables (for example, counts grouped by folder, file type, school year, or form type), so no charts table is needed. Bulk operations are performed against selected `files` rows; no bulk upload/download/delete table is needed unless the backend specifically needs durable job progress for large asynchronous uploads.

### 2026-12-10 — Frontend backend-integration scaffold

- Added an opt-in typed Laravel API client in `app/utils/backend-api.ts` and backend DTOs in `app/types/backend.ts` for auth, account review, folders, files, memos, and analytics.
- Added configurable public API origin/prefix (`NUXT_PUBLIC_API_BASE`, `NUXT_PUBLIC_API_PREFIX`) and `.env.example`. Leaving the API base empty keeps the browser-only demo unchanged; the client throws a clear configuration error if called without a base URL.
- Client sends cookie credentials, forwards an available XSRF cookie on mutations, normalizes HTTP/validation errors, and includes a Sanctum CSRF preparation helper. It does not store access tokens.
- Added `BACKEND_INTEGRATION.md` with proposed endpoints, response envelope, ERD alignment, integration steps, and important mapping mismatches. Current Vue pages still use browser storage and are not switched to the API; the backend team must confirm routes and response DTOs before wiring each feature.
- No Laravel/server routes, migrations, or database code were created. `pnpm.cmd run build` completed successfully. The scaffold and pending project account-registration changes were committed as `8f4e0aa` (`Prepare frontend for backend integration`) and pushed to `origin/main`.

### 2026-12-11 — Inspected sibling backend API

- Located the backend at `C:\Codex\ITE18\Final\Projects\ite_18_backend-main\ite_18_backend-main`; it is NestJS, not Laravel. Its global prefix is `/api`, default port is 3000, and auth uses JWT bearer tokens.
- Actual endpoint families: health; login/me/change-password; admin user CRUD; school-form file-record CRUD; student CRUD with parent/guardian routes; form types/fields; lookup tables; admin activity logs.
- No endpoints were found for public registration/account approval, memo calendar, folders, binary file upload/download, trash/restore, bulk actions, or analytics.
- Backend `files` are form records with `formTypeId`, `schoolYear`, grade/section, and `details`; they are not the document-upload records represented by the Nuxt frontend. Backend users lack display name/status fields.
- Response success envelope is `{status:"success",data,...}`; errors use `{status:"error",message,errors?}`, with validation errors as `{field,message}` arrays. The current frontend API client expects Laravel-style routes and does not send bearer JWT, so it must be adapted before connecting.
- Port 3000 conflicts with Nuxt's default port; run one side on a different port and set CORS origin to the actual frontend origin.
- Updated `BACKEND_INTEGRATION.md` with the actual route inventory and compatibility gaps. No backend or frontend API wiring was changed; no tests/build run for this read-only endpoint review.

### 2026-12-10 — Simplified sign-in

- Removed the Teacher/Admin choice from the sign-in screen so staff do not have to identify their role before logging in.
- Sign-in now looks up the account and authenticates against its saved credentials and status; permissions still come from the account's saved role.
- No build or browser check was run for this change. Git status was not checked during this update.

### 2026-12-11 — Adapted frontend API scaffold for NestJS

- Replaced the Laravel/Sanctum proposal in the frontend API scaffold with the actual sibling NestJS contract (`/api`, camelCase DTOs, JWT bearer authentication, and Nest success/error envelopes).
- Rebuilt `app/utils/backend-api.ts` around existing backend routes for login/current user/password, admin users, school-form records, students and parents/guardians, form types/fields, lookups, activity logs, and health. The client stores its JWT in the current browser session; logout clears the local token because the API has no logout endpoint.
- Changed the default API prefix to `/api`; updated `.env.example`, README, and `BACKEND_INTEGRATION.md` with local setup guidance (run backend on port 3001, allow CORS from Nuxt at port 3000).
- Explicitly documented API gaps: no public registration/account approval, memo, folder, binary document storage, bulk action, Trash/restore, or analytics routes. Nest `/files` means school-form records and cannot safely stand in for uploaded document files.
- The existing Vue pages remain on browser-local demo storage; setting the API URL does not connect them. No backend files were changed.
- `pnpm.cmd run build` completed successfully on 2026-12-11. No separate tests were run.
- Current working tree has local changes in the client/config/docs and the existing `app/pages/index.vue` change; this NestJS adaptation has not been committed or pushed.

### 2026-12-11 — Connected matching frontend screens to NestJS

- Wired the sign-in page to `POST /api/auth/login`, restored an existing session through `GET /api/auth/me`, and connected sign-out to local JWT clearing (the server has no logout route). The JWT remains in `sessionStorage`, not local storage.
- Connected Settings password change to `PUT /api/auth/password`.
- Connected the Admin Accounts screen to `GET /api/users`; added an Admin-only form that creates users through `POST /api/users`. Server accounts are shown as active because the API has no pending/inactive/denied states. Public registration and approval controls are hidden in API mode because no such server endpoints exist.
- Set the default API origin to `http://127.0.0.1:3001`, while preserving browser-demo mode by setting `NUXT_PUBLIC_API_BASE=`. Added an in-app note that uploaded documents and memorandum records remain local because NestJS has no matching routes/data models.
- Updated `BACKEND_INTEGRATION.md` and README to describe actual screen connections and the required backend port/CORS settings (`PORT=3001`, `CORS_ORIGIN=http://localhost:3000`). No backend files were changed.
- `pnpm.cmd run build` completed successfully. A read-only health request to `http://127.0.0.1:3001/api/health` was refused because the NestJS server is not currently listening there; live API sign-in/list/create could not be exercised until the backend is started and configured with its database.
- Changes are local and not committed or pushed.

### 2026-12-11 — Clarified API connection failures

- Read-only health checks to localhost ports 3000 and 3001 both failed with connection refused; the NestJS backend is not currently listening locally.
- Improved API error handling so a refused/network request names the configured API URL, backend port, and CORS origin to check. HTTP 503 now explains that the API is reachable but its database is unavailable.
- No backend settings were changed. `pnpm.cmd run build` completed successfully after the error-message update.

### 2026-12-11 — Added Student Forms and student workflow

- Selected the second title from the provided choices: **Student School Forms File Management System**. Updated the Nuxt document title, login heading, and sidebar subtitle.
- Added Student Forms and Students navigation. API sign-in and restored sessions now land on Student Forms.
- Added `app/components/StudentFormsWorkspace.vue`: Teachers/Admins can list and add students through `/api/students` and lookup routes; create Student Form records by choosing a backend form type, school year, grade/section, student, and its dynamic fields; view saved record details; Admins can add fields with data type/required settings through the existing form-field route.
- Connected the module to form types, form fields, school-form record list/create/detail endpoints. The backend `/files` contract is used for structured form records, not for binary document uploads. Existing uploaded-document manager, memo calendar, folders, Trash, and chart data remain local because those APIs are absent.
- Hid the unrelated document search and memo-calendar preview while in Students/Student Forms views. Added integration notes describing the new screen-to-endpoint connections.
- `pnpm.cmd run build` completed successfully after the title and CSS visibility adjustments. `GET http://127.0.0.1:3001/api/health` was refused because NestJS is still not running locally, so the Student Forms calls could not be exercised against a live DB. No backend files changed.

### 2026-12-11 — Checked for an existing backend account

- Interpreted the screenshot: it is Command Prompt (`cmd.exe`), where `$env:PORT="3001"` is not valid PowerShell syntax. For CMD, use `set PORT=3001` and `set CORS_ORIGIN=http://localhost:3000` before starting NestJS; PowerShell uses `$env:PORT="3001"`.
- Checked backend setup without printing secret values: there is no `.env` in the backend or its parent project directories, no `DATABASE_URL`/`JWT_SECRET` in this process, no backend `node_modules`, no local PostgreSQL/Docker service, and localhost port 5432 does not accept connections. So the live database cannot be queried from this machine as currently configured.
- `database/seed.sql` documents seeded test accounts (`admin01` and `t_santos`) and passwords, but this only proves the seed script defines them. It does not prove `seed.sql` has been applied to the actual DB. Backend login expects `username`, not email.
- No backend or database files were changed.

### 2026-12-11 — Rechecked ERD tables against Student Forms frontend

- Reopened and visually reviewed all three pages of `Untitled-1.pdf` (the dbdiagram ERD), then compared the tables and relationships against the sibling NestJS `database/schema.sql`, DTOs, entity models, service validation, and `app/components/StudentFormsWorkspace.vue`.
- Confirmed the ERD/backend table model is represented in the connected Student Forms feature: students use `student` plus lookup tables (`gender`, `mother_tongue`, `religion`, `remarks`) and optional `parents`/`guardian`; form templates use `form_types`/`form_fields`; saved form records use `files`/`file_details`; ownership and audit data use `users`/`activity_logs`. The `files` table in this backend stores form records, not uploaded binary documents.
- Corrected the frontend to allow the ERD/API’s nullable `file_details.student_id` for SF7 entries, while continuing to require a student for other form types. Added browser-side checks matching API school-year format and consecutive-year rules, required values, text-length and number/decimal/date value formats, and prevented future student birth dates. The student/profile input limits already matched the DTO schema.
- The schema deliberately allows only one parents row and one guardian row per student; each is optional and cascading. The frontend’s optional parent/guardian sections match that relationship.
- `pnpm.cmd run build` completed successfully after these changes. The NestJS API/database are still not running/configured locally, so the frontend changes were verified by production build and static comparison, not live database requests.
- No backend or ERD files were changed. Changes are local and not committed or pushed.

### 2026-12-11 — Created an independently configured frontend copy

- Copied the frontend into `C:\Codex\ITE18\Final\Projects\student-components-configured` so the separate copy can be run and continued independently from `student-components`.
- Copied all project source, Nuxt config, API client/types, docs, and `Teach_Rec.txt`. Left generated/dependency/repository directories (`.git`, `node_modules`, `.nuxt`, `.output`, and temporary PDF renders) out of the initial copy; then installed the locked dependencies into the copy.
- Changed only the copy’s package name to `student-components-configured`, added its ignored local `.env` from `.env.example` pointing to `http://127.0.0.1:3001/api`, and updated its README with copy-specific run instructions and the distinction between browser-local demo data and backend-backed student/form features.
- `pnpm.cmd install` completed successfully using the local package store after an offline attempt showed one missing cached package. `pnpm.cmd run build` then completed successfully in the copied project.
- The backend is still not running/configured in this workspace, so API-backed login and database operations have not been exercised. No backend source or database was changed. The new copy has no Git metadata and is not committed or pushed.

### 2026-12-11 — Fixed the Command Prompt run instructions

- The user’s screenshot showed `pnpm dev` failed because Windows Command Prompt could not find a global `pnpm` command. The copied project itself has a working local Nuxt CLI and its dependencies are installed.
- Added `run-dev.cmd` to launch `node_modules\\.bin\\nuxt.cmd dev` from the copy directory without relying on `pnpm` being on PATH. Updated the copy README to use this launcher and explain the fallback dependency-install step.
- The production build in this copy had already passed; the launcher only wraps that installed local Nuxt CLI. It does not alter the original frontend or install global tools.
- Confirmed `cmd.exe /d /c run-dev.cmd` launches the local Nuxt CLI. In this workspace, Nuxt reported port 3000 was occupied and selected 3001, which would overlap the configured NestJS API port. Stopped the dev process started for this check and updated the README to explain freeing port 3000 before running both services together. Do not kill an unidentified process; stop the old frontend from its own terminal with Ctrl+C.

### 2026-12-11 — Explained how to start the NestJS backend

- Checked `C:\Codex\ITE18\Final\Projects\ite_18_backend-main\ite_18_backend-main`. Its `package.json` defines `npm run start:dev` for watch-mode startup. In the supplied screenshot, `npm install` had been entered but had not yet returned to the CMD prompt; wait for it to complete before entering the next command.
- The backend requires `DATABASE_URL` and a `JWT_SECRET` of at least 32 characters at startup. This checkout currently has neither `.env` nor `.env.example` despite the validation error text recommending that template. Do not use the frontend `.env` as backend configuration.
- The backend uses PostgreSQL and expects a prepared database. For a brand-new local development database only, apply `database/schema.sql` followed by `database/seed.sql`. For a team/shared database, use the DB URL and setup instructions from the backend teammate; do not reapply schema/seed to an existing database without their confirmation.
- To connect to the copied Nuxt frontend, start the API on port 3001 and set CORS origin to `http://localhost:3000`. CMD uses `set "PORT=3001"` and `set "CORS_ORIGIN=http://localhost:3000"`; `$env:...` is PowerShell syntax and does not work in CMD.
- No backend source, environment file, or database was changed. Local PostgreSQL availability and the current `npm install` process could not be confirmed from this check; a live backend/API/database connection is not confirmed.

### 2026-12-11 — Prepared backend local setup files

- Added the missing backend `.env.example` with development defaults for port 3001 and CORS origin `http://localhost:3000`, plus clearly marked placeholders for PostgreSQL `DATABASE_URL` and a private 32+ character `JWT_SECRET`. The actual `.env` remains ignored and must be created locally with real values.
- Updated the backend environment-validation error to point to the now-existing template, and added Windows CMD setup/run instructions to the backend README, including safe schema/seed order for an empty local database and health/Swagger URLs.
- Confirmed this environment still has no PostgreSQL listener at `127.0.0.1:5432`; the required `@nestjs/core`, `typeorm`, and Nest CLI files were also absent while the user’s `npm install` was underway. Did not run another install concurrently or create a database.
- The backend cannot fully start until npm install completes and a real PostgreSQL database URL plus JWT secret are placed in the ignored backend `.env`. No real credentials or database changes were created. Changes are local and not committed/pushed.
- Updated backend `src/config/env.validation.ts` so copying the example without replacing its password/secret placeholders fails with a clear configuration message instead of silently using the example JWT secret. Replaced the generic starter-description line in the backend README with the project's actual purpose.

### 2026-12-11 — Clarified interrupted backend dependency install

- The user’s screenshot showed `npm run start:dev` ran before `npm install` had completed, so npm could not find the local Nest CLI (`nest is not recognized`). They then re-ran `npm install`.
- Checked the backend folder: `node_modules/.bin/nest.cmd`, `@nestjs/cli`, `@nestjs/core`, and TypeORM were still absent at check time. This confirms the dependency installation needs to finish before starting the API. The existing backend `.env` was not read or printed; user should keep their local connection string and JWT secret private.
- Once `npm install` returns to the prompt successfully, run `npm run start:dev`. The remaining DB prerequisites are a valid PostgreSQL URL in the backend `.env` and a reachable database on that URL. No backend install was run concurrently and no secrets/database were changed.

### 2026-12-11 — Connected guidance to the deployed API workflow

- The user clarified that the backend team already deployed the API, so local NestJS installation/startup is not required for connecting the frontend.
- Checked frontend copy `.env`: it still targets `http://127.0.0.1:3001` with the `/api` prefix. The API helper appends this prefix. Searched the backend source/docs and Postman folders (excluding dependencies); no deployed public API URL is saved in the checked project files.
- Added instructions to `BACKEND_INTEGRATION.md` and README explaining to set `NUXT_PUBLIC_API_BASE` to the deployed API host without `/api`, keep `NUXT_PUBLIC_API_PREFIX=/api`, restart Nuxt, and configure the backend's deployed CORS allowlist for the actual frontend origin (the exact localhost port Nuxt prints, or the deployed site origin).
- At the latest check, the previously interrupted `npm install` had completed (local Nest CLI/core and TypeORM files now exist), but the frontend still cannot target the deployed API until its public URL is provided. No local backend was started and no credentials were inspected or changed.

### 2026-12-11 — Set the Render API host in the frontend copy

- The user provided the deployed host from a screenshot: `ite-18-backend.onrender.com`, and clarified to add `https://` before it while keeping `/api` after the host.
- Updated only the copied frontend's ignored `.env`: `NUXT_PUBLIC_API_BASE=https://ite-18-backend.onrender.com`; kept `NUXT_PUBLIC_API_PREFIX=/api`. The helper composes requests such as `/api/health` and `/api/auth/login` from these settings.
- Tried a read-only request to `https://ite-18-backend.onrender.com/api/health`; the web tool could not open the API and the escalated PowerShell request timed out. Live deployment health and deployed CORS settings therefore remain unverified.
- To apply the changed setting, restart the copied frontend (`Ctrl+C`, then `run-dev.cmd`). If browser requests fail with CORS, the backend team needs to allow the frontend's exact origin in its deployed `CORS_ORIGIN` configuration.

### 2026-12-11 — Clarified API connection error for hosted URLs

- The user showed the login screen still reporting local-backend instructions even though its configured API host is the Render domain. Confirmed the copied frontend is already configured with base `https://ite-18-backend.onrender.com` and prefix `/api`; deploying the frontend is not required for local testing against a deployed API.
- Updated `app/utils/backend-api.ts` so connection failures distinguish local API hosts from deployed hosts. For a deployed host, the message now suggests checking deployment health and allowing the actual browser origin in CORS instead of telling the user to start a local server.
- Re-attempted a read-only health request. The browser lookup could not access the endpoint and the prior direct request timed out, so the deployed service/health/CORS status remains unverified. The app can still be run locally; backend CORS must allow the origin shown in Nuxt's startup output.
- `pnpm.cmd run build` completed successfully after the error-message change. No frontend deployment was made.

### 2026-12-11 — Diagnosed continued browser connection error

- The user screenshot now shows the improved deployed-host error naming `https://ite-18-backend.onrender.com/api` and local origin `http://localhost:3000`. The copied frontend `.env` is correctly set to base `https://ite-18-backend.onrender.com` plus prefix `/api`.
- Read the sibling backend CORS setup: `src/app.setup.ts` allows `CORS_ORIGIN` when configured, but defaults to `http://localhost:5173`. If the deployed Render service has no `CORS_ORIGIN=http://localhost:3000`, browser requests from this Nuxt origin will be blocked. Backend team must set this in the Render service environment and redeploy/restart; add the production frontend origin too when one exists.
- Rechecked the public health endpoint through the web tool; it remains inaccessible from this environment, so cannot distinguish service availability from CORS based on a live response. No frontend deployment is needed for local testing, and no deployed backend settings were changed.

### 2026-12-11 — Diagnosed local Nest startup environment error

- User screenshot shows `npm run start:dev` now compiles successfully and starts Nest, but environment validation exits because backend `.env` still contains the example `DATABASE_URL` password and `JWT_SECRET` placeholder.
- This is no longer an install/`nest` command problem. A local backend needs a real PostgreSQL connection string and a private 32+ character JWT secret. Those values cannot be inferred from the code or replaced with guesses.
- Since the user said the backend team already deployed the API, the simplest route is to stop this local process with Ctrl+C and point the frontend copy's `.env` at the deployed API host. That host is not recorded in the workspace; request it from the backend team. If they specifically need a local backend, they need the DB URL and development JWT secret from the backend team.
- No backend credentials or DB data were read or changed. Existing integration guide already describes changing `NUXT_PUBLIC_API_BASE`, preserving `/api`, restarting Nuxt, and configuring CORS for the exact frontend origin.

### 2026-12-11 — Switched frontend back to local backend

- Removed the deployed Render API host from the active frontend `.env`, Nuxt fallback, and `.env.example`; the API base is now `http://127.0.0.1:3001` with `/api` as the prefix.
- Updated the README to describe local backend testing as the current setup. The integration guide retains generic deployment instructions for future use.
- The sibling NestJS backend must be started on port 3001 and allow the Nuxt origin `http://localhost:3000` in CORS. No backend settings, credentials, or database files were changed.

### 2026-12-12 — Memorandum ownership controls

- Added creator IDs to newly created browser-local memoranda. Teachers and Admins can create and view memoranda; only the creating account sees edit/delete controls and can pass the matching creator check in the update/delete handlers.
- Existing stored memoranda without creator metadata remain view-only because their creator cannot be determined safely.
- Confirmed the Nuxt production build completed. Memoranda still use this browser's local storage; these ownership checks are frontend behavior, not server-enforced authorization.

### 2026-12-12 — Connected memorandum calendar to backend endpoints

- Added API client calls for `GET/POST /api/memorandums`, `PATCH /api/memorandums/:id`, and `DELETE /api/memorandums/:id`; UI now loads server memoranda after backend sign-in and saves edits/deletes to the server. Local demo mode continues using browser storage.
- Updated the connection banner to say memoranda use the API and uploaded file bytes remain browser-local; backend errors are surfaced there.
- Build verification: `pnpm.cmd exec nuxt build` completed successfully.
- The screenshots establish the route paths and ownership rules, but do not show the memorandum DTO field schema. The frontend currently sends `title`, `date`, and `details`; runtime CRUD could not be confirmed because the deployed API could not be reached from this environment. Confirm those field names against the Swagger request schema when available.
- Git state: branch `student-components-configured-v2`; modified `app/pages/index.vue`, `app/types/backend.ts`, and `app/utils/backend-api.ts`; not committed or pushed. Next step: confirm the request DTO and test create/list/edit/delete with the deployed API.

### 2026-12-12 — Memorandum Add button remains unresponsive

- **Symptom:** On the running configured frontend at `http://localhost:3000/#workspace`, the signed-in Admin sees the “Add memorandum” buttons, but clicking them does not open the memo form. This was reproduced in the live Chrome window.
- **Cause:** **Not resolved.** The Add button is wired to `openMemoDialog`, which sets the local `memoDialogOpen` state; the form is rendered when that state is true. The backend API calls only run after submitting the form, so the backend integration is unlikely to explain why the form fails to open. The specific reason the live click does not trigger the handler has not been identified.
- **Git status:** Creator ownership controls are pushed in `f76f1ab` (`Add creator controls for memoranda`) on `student-components-configured-v2`. The follow-up backend memorandum API changes (`GET/POST/PATCH/DELETE`) remain modified locally and uncommitted/unpushed, along with the handoff update.
- **Status:** **Not resolved.** No memorandum was created during troubleshooting. Next: inspect the running Nuxt instance/browser console and verify the page is served by this configured project; then retest the Add button before pushing the local API integration.

### 2026-12-13 — Published memo API integration update

- The branch now contains memo API integration in commit `e8a37fb` (`Fix memo integration and frontend build`): `GET/POST /api/memorandums`, `GET /api/memorandums/:id`, `PATCH/DELETE /api/memorandums/:id`. In backend mode, the calendar loads and saves through these routes; browser-demo mode remains local.
- This follow-up records the pushed branch state and its remaining backend requirement. The deployed Swagger screenshot confirms the endpoints and creator-only update/delete descriptions. The checked-in backend SQL schemas do not include the `memorandums` table, so confirm it is provisioned in the deployed database before relying on persistence. The local backend copy was not modified.
- The latest frontend commit also updates the status banner and save dialog to identify server-backed memos and browser-local uploads. README and integration notes describe the new boundary.
- The Add memorandum click issue remains **Not resolved** as recorded above. This API update does not claim to fix that separate UI issue. No live memo CRUD was exercised in this workspace.
### 2026-12-14 — Remove dummy file entries

- Removed the nine seeded demo file rows from `app/pages/index.vue`; a fresh browser file list now starts empty.
- Added a one-time migration that filters the known legacy demo IDs (`sf1`, `sf2`, `agenda`, `form137`, `sf5`, `sf7`, `sf3`, `sf4`, `sf6`) from `northfield.v2.files` on app load, preserving other locally uploaded records.
- Fixed the All files table: the configured branch had omitted the `v-for` that renders `shownFiles`, so folder counts and pagination reported file rows while the table displayed none. Restored the file row with selection, star, edit, delete, restore, and open actions.
- Restricted the memo calendar/upcoming-events preview to file views (`All files`, `Recent`, `Starred`, and `Trash`) so it is not shown in Accounts, Students, Student Forms, Analytics, Help, or Settings.
- Replaced the vertical pill-style Files by type visualization with horizontal bars, matching the Files by folder chart.
- Added Active/Inactive account controls to backend mode and enabled the inactive list for both backend and browser-demo modes. Frontend calls Admin-only `PUT /api/users/:id` with `isActive`; the backend now persists the field, rejects inactive login and sessions, prevents self-deactivation, and protects the last active Admin.
- Existing database deployment needs the additive migration `C:\Codex\ITE18\Final\Projects\ite_18_backend-main\ite_18_backend-main\database\migrations\2026-12-14-user-activation.sql` applied before the API version is deployed. Existing accounts default to active. Frontend/backend changes are local; no deploy or tests were run.
- Added an Admin-only Delete action to the Students list with a confirmation dialog. The existing NestJS API already exposes an Admin-protected `DELETE /students/:id`; deleting a student preserves form detail values while the database clears their student link.
- Updated README to describe an initially empty file list and CSV export for records without attachments.
- This affects browser-local file rows only; it does not delete student form records from the backend database.
- Changes are local and uncommitted/unpushed. No automated tests were run.

### 2026-12-14 — Add registration password strength check

- Added a live Weak/Moderate/Strong strength label and meter to account registration. Strength considers length and character variety; weak passwords are blocked at submission with guidance to choose a stronger password.
- This is frontend validation for the browser-based registration flow. The backend password policy was not changed.
- No build or automated tests were run. Changes are local and uncommitted/unpushed.

### 2026-12-14 — Clarify Admin account activation controls

- Initial interpretation limited activation controls to Admin targets; that was not the intended behavior and was corrected on 2026-12-15.
- Current Git status at that time: `HANDOFF.md` and `app/pages/index.vue` were modified locally on `student-components-configured-v2`; those changes had not been committed or pushed. No build or automated tests were run.

### 2026-12-15 — Let Admins manage Teacher account access

- Corrected the Accounts screen so a signed-in Admin sees Deactivate for active Teacher accounts and Reactivate for inactive Teacher accounts. These controls are hidden for Admin accounts and for non-Admin viewers.
- Updated both backend and browser-demo handlers to allow only Admin actors to change Teacher account status. Admin accounts cannot be changed through these controls.
- Local changes are in `app/pages/index.vue` and `HANDOFF.md` on `student-components-configured-v2`; not committed or pushed. No build or automated tests were run.

### 2026-12-15 — Soften dark theme colors

- Replaced the green-black background and bright green accent with charcoal/slate surfaces, softer neutral text, muted sage accents, and a subdued warm chart accent for a calmer dark appearance. Updated the Settings dark-mode swatch to match.
- No build or visual browser check was run. Changes are local and uncommitted/unpushed.

### 2026-12-15 — Add Pinia workspace state

- Added `pinia` and the official `@pinia/nuxt` module, registered the Nuxt module, and created `app/stores/workspace.ts` as the shared workspace store.
- Migrated shared session/user, files, accounts, memos, custom folders, current view, search/filter/sort, display mode, active folder, and theme state from the main page into Pinia. Browser storage and API behavior remain managed by existing page actions.
- This implements the state-management architecture described as planned in the frontend report; the report's current-implementation section had accurately stated that earlier code used local Vue state instead.
- Dependency installation and `pnpm run build` completed successfully; `git diff --check` passed. No automated tests were run.
- Implementation was committed and pushed to `origin/student-components-configured-v2` as `342a535` (`Add Pinia workspace store`). This handoff update is local and uncommitted.

### 2026-12-15 — Diagnose deployed account activation failure

- Checked the configured frontend request: account activation sends `PUT /api/users/:id` with `{ isActive }`.
- The deployed API health endpoint returned success with database status `ok`. Its public Swagger schema for `UpdateUserDto` lists `email`, `role`, and `password`, but not `isActive`; the currently deployed API therefore does not expose the local activation update yet.
- The local NestJS backend source includes `isActive` on the user entity and update DTO, and the required additive migration is `database/migrations/2026-12-14-user-activation.sql`. The existing database must receive this migration and the updated API must be deployed. Confirm Swagger lists `isActive` after deployment, then retry from the frontend. Check backend deployment logs for the specific 500 cause if it persists.
- No remote database or deployment settings were changed. Diagnosis recorded locally; this handoff update is not committed/pushed.

### 2026-12-15 — Remove account activation controls from frontend

- Removed Teacher Deactivate/Reactivate controls and the frontend `PUT /api/users/:id` activation call. The Accounts page is back to listing active accounts without account activation controls; Admin account listing/creation remains.
- Removed `isActive` from the frontend user/update DTO types. Backend source and deployment were not changed; account activation must be handled by the backend team if it is needed later.
- `app/pages/index.vue`, `app/types/backend.ts`, and `app/utils/backend-api.ts` were committed and pushed as `e9045d4` (`Remove frontend account activation controls`) on `student-components-configured-v2`. `pnpm run build` completed successfully; no automated tests were run.

### 2026-12-15 — Add custom-folder deletion

- Added a trash button to custom folder cards and a confirmation dialog. Built-in school folders cannot be deleted.
- Deleting a custom folder preserves its files by moving them to Administrative Records, adjusts the remaining folder indexes, and returns to All files if the deleted folder was open.
- `pnpm run build` completed successfully and `git diff --check` passed. The folder-delete implementation and this handoff entry are local and uncommitted/unpushed.

### 2026-12-17 — Use Pinia for shared workspace behavior

- Expanded `app/stores/workspace.ts` beyond storing shared values: Pinia now derives the filtered file list, file and memo search results, account status lists, and account search results. Navigation, filter clearing, custom-folder creation, and custom-folder deletion are store actions.
- Updated the main page to use those getters and actions. `StudentFormsWorkspace.vue` now reads the signed-in Admin role directly from the shared store instead of receiving it as a prop.
- Search appearance and results remain the same; Pinia now computes the shared results that the UI displays. Backend student-form search remains in the page because it uses records fetched from the school API.
- `pnpm run build` completed successfully and `git diff --check` passed. Changes are local and uncommitted/unpushed on `student-components-configured-v2`; no automated tests were run.

### Presentation study notes — Lesson 1: Project overview

- **Project:** Student School Forms File Management System. It helps school staff organize documents, find files, and manage student forms and memorandums.
- **Show in the video:** Open All Files, demonstrate Search, then briefly open Student Forms and Calendar.
- **Suggested introduction:** “Good day. Our project is the Student School Forms File Management System. It helps school staff organize documents, find files quickly, and manage student forms and memorandums. For the frontend, we use Vue and Nuxt to build the interface, and Pinia to manage shared data.”
- **Practice question:** Why did your group create this system? Prepare an answer in your own words based on the school’s needs.

### Presentation study notes — Lesson 2: File management

- **Show:** Upload a sample document, search for it, open its folder, star it, move it to Trash, and restore it.
- **Code:** `app/pages/index.vue` contains `uploadMany`, `saveFile`, and `openFile`. Document attachments are stored in browser IndexedDB and their metadata in localStorage.
- **Say:** “The file manager helps staff organize documents. They can search, star, delete, and restore files. The uploaded documents and their details are stored in this browser.”
- **Practice question:** Where are uploaded files stored, and what happens when you restore one?

### Presentation study notes — Lesson 3: Pinia

- **Show:** Type a sample filename into Search, then open `app/stores/workspace.ts` and point to `searchFileResults`. In `app/pages/index.vue`, show `storeToRefs(workspace)` and the search results displayed by the page.
- **Say:** “Typing in Search updates `query`. Pinia checks the stored file details and supplies matching results to the interface. The same store also holds shared workspace values and manages folder actions.”
- **Practice question:** What does Pinia do when someone searches for a file?

### Presentation study notes — Lesson 4: UI and UX

- **Show:** Toggle dark mode, point out the search field and folder buttons, and open a deletion confirmation dialog.
- **Code:** `app/pages/index.vue` contains `toggleTheme`, the search UI, and confirmation dialogs. `app/assets/css/main.css` contains shared styling.
- **Say:** “Clear labels, readable colors, and confirmation dialogs help people understand their actions and avoid accidental deletion.”
- **Practice question:** Why does the app ask for confirmation before deleting a folder?

### Presentation study notes — Lesson 5: Accessibility and responsive layout

- **Show:** Press Ctrl+K to focus Search, use Tab to move between controls, press Escape to close a dialog, then resize the browser and open the mobile menu.
- **Code:** `app/pages/index.vue` contains the `keyboard` handler and responsive styles. `app/assets/css/main.css` includes visible keyboard focus styles.
- **Say:** “Keyboard controls and visible focus help users move through the interface. The layout also adapts to smaller screens.”
- **Practice question:** How does the interface help someone using a keyboard or a phone?

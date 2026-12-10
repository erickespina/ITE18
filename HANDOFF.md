# Project handoff

Updated: 2026-12-10 (Asia/Singapore)

Keep this file as the running handoff for the Northfield School Files final project. At the end of future work sessions, add a dated entry with what changed, what was verified, current Git state, and the next useful steps.

## Project location and purpose

- Project: `C:\Codex\ITE18\Final\Projects\student-components`
- App: Northfield School Files, a Nuxt 4 / Vue 3 school file workspace recreation based on the supplied Figma prototype and course materials.
- Main interface: `app/pages/index.vue`; global styles: `app/assets/css/main.css`; project guidance: `Teach_Rec.txt`; setup and limitations: `README.md`.
- The app is a browser-only demo. File records, accounts, theme, and memoranda use browser storage. There is no server-side authentication or shared database.

## Current product behavior

- Light and Dark are the only workspace modes. Light is the default. The separate Orange theme was removed; orange remains only as a chart accent from the earlier chart-color request.
- The workspace includes file search, file type filtering, sorting, List/Tiles view, folders, uploads/downloads, bulk actions, Trash, a memo calendar with upcoming events, charts, Help, and Settings.
- The Accounts page is admin-only and groups accounts as Pending approval, Active, Inactive, and Denied requests. Pending requests can be approved as Teacher or Admin, or denied; denied requests can be returned to Pending approval.
- The first account created becomes the Admin only as a local demo bootstrap. Later registration forms accept a school email and submit a pending request without a role picker. An existing Admin assigns Teacher or Admin during review. There is no Student role in the current app.
- The login form offers Teacher and Admin choices, then checks that the selected choice matches the role saved on the account. Choosing Admin does not grant Admin rights.
- Demo passwords are hashed in the browser, but browser storage and client-side checks do not provide production security. Never use real passwords or sensitive student records in this demo.

## Recent work and verification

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

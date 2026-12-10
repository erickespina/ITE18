# Backend integration contract (frontend only)

This project remains a browser-only demo by default. No Laravel code, routes, migrations, or database are included here. The typed client in `app/utils/backend-api.ts` is opt-in and does not make network requests until one of its methods is called. Keep the existing local demo as the fallback until the backend team confirms and implements a matching contract.

## Configuration

Copy `.env.example` to `.env` when the backend is available, then set:

```env
NUXT_PUBLIC_API_BASE=http://127.0.0.1:8000
NUXT_PUBLIC_API_PREFIX=/api/v1
```

These are public connection settings, not secrets. Never put credentials, signing keys, or database passwords in a `NUXT_PUBLIC_*` variable. The API client fails with a readable `BackendApiError` when no API base is configured; the current UI still uses browser storage because it has not yet been switched over to API-backed repositories.

## Request and response conventions

- JSON responses use a Laravel resource envelope: `{ "data": ..., "message": "..." }`; validation responses use HTTP 422 with `{ "message": "...", "errors": { "field": ["..."] } }`.
- Collection responses place the record array in `data`; optional `meta` and `links` can carry pagination information.
- Use snake_case names and database IDs at the HTTP boundary. The UI currently uses camelCase fields, string IDs, and folder array positions; when connecting the UI, add explicit response mappers. **Do not send the UI's folder array index as `folder_id`.** Fetch folders and translate between backend folder IDs and UI folder choices.
- Use JSON over HTTPS and session cookies rather than saving access tokens in localStorage. The client sends credentials and includes the XSRF header when the Laravel `XSRF-TOKEN` cookie exists. For Sanctum, call `api.prepareCsrf()` before sign-in/sign-up and configure the backend's stateful domains, CORS allowed origin, and credentials together.
- The frontend's `username` field currently contains the school email. The ERD `users` table has no display name although the registration page asks for one; add `name` to the API user resource (and DB schema) or agree on a display-name mapping before wiring the account screens.
- Never return `password_hash`, salts, reset secrets, or other credential material in API resources.

## Proposed routes for the backend team to confirm

Import `useBackendApi` from `~/utils/backend-api` and call it from a Nuxt setup context. The methods currently expect the routes below. They are a frontend proposal, not implemented server routes. If the backend chooses different paths or payloads, update the client once rather than scattering URL strings through Vue components.

| Method | Proposed route | Expected payload/result |
|---|---|---|
| `auth.register` | `POST /auth/register` | `{name,email,password,password_confirmation}`; creates pending request (first Admin should be provisioned securely by backend setup). |
| `auth.login` | `POST /auth/login` | `{email,password}`; returns `{data:{user}}` and establishes secure session cookie. |
| `auth.me` | `GET /auth/me` | Current authenticated user. |
| `auth.logout` | `POST /auth/logout` | Ends the session. |
| `accounts.requests` | `GET /account-requests` | Admin-only pending/reviewed requests with status and display name. |
| `accounts.review` | `PATCH /account-requests/{id}` | `{decision:"approve"|"deny",role?:"admin"|"teacher",review_note?}`; backend enforces Admin permission. |
| `folders.list/create` | `GET/POST /folders` | Folder IDs, names, optional descriptions and parent IDs. |
| `files.list` | `GET /files` | Paginated file resources; support query params for search, type, folder, sort, school year, and trash state. |
| `files.upload` | `POST /files` | Multipart `file` plus folder/year/description/keywords; returns file metadata, not file bytes. |
| `files.update` | `PATCH /files/{id}` | Editable file metadata. |
| `files.trash/restore` | `DELETE /files/{id}`, `POST /files/{id}/restore` | Soft delete and restore. Backend authorizes every file action. |
| `files.permanentlyDelete` | `DELETE /files/{id}/permanent` | Permanently removes a trashed file and its stored binary after the UI's confirmation step. |
| `files.bulkTrash` | `POST /files/bulk-trash` | `{file_ids:[...]}`; validates access to every ID and returns `{affected:n}`. |
| `files.download` | `GET /files/{id}/download` | Authenticated binary response with a safe `Content-Disposition` filename. |
| `memos.list/create/remove` | `GET/POST/DELETE /memos[/{id}]` | Shared memo records with title, details, scheduled date/time, creator, and optional school-year scope. |
| `analytics.summary` | `GET /analytics/summary` | Counts grouped by folder, file type, and school year, filtered by the caller's access. |

## ERD alignment checks before wiring the UI

- Add/confirm `folders`, a `files.folder_id` foreign key, and the file storage metadata (`original_filename`, `storage_key`, `mime_type`, `size_bytes`). Keep file bytes in server/object storage.
- Add/confirm a `memos` table for shared calendar data.
- Add/confirm `users.name`, account `status`, and reviewer fields. A separate account request table is optional if request history is needed.
- Add soft-delete timestamps to files for Trash/restore. Extend activity-log actions for downloads if they must be audited.
- The chart screen needs aggregate API responses; it does not need a chart table. Bulk file actions use file IDs and do not require a bulk table for synchronous requests.

## Safe integration order

1. Backend team confirms route names, validation rules, auth/session approach, and response fields against this proposal.
2. Backend and frontend agree how internal `id`, email/name, file metadata, role/status, and folder IDs map between API DTOs and current Vue data shapes.
3. Add DTO-to-UI mappers and connect one feature at a time. Keep local mode selectable until the backend workflows are verified.
4. Remove browser-local account/session handling only after cookie login, role checks, approval, and logout work through the backend. Do not treat client-side role checks as authorization.

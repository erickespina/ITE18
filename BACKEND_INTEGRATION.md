# NestJS backend integration (frontend only)

The sibling backend at `C:\Codex\ITE18\Final\Projects\ite_18_backend-main\ite_18_backend-main` is NestJS. The typed client and sibling source describe the integration.

## Current frontend connection

The app is titled **Student School Forms File Management System** and uses the NestJS API for sign-in, session restore, sign-out, password changes, Admin user listing/creation/activation, student lookup/creation, Student Forms listing/creation, Admin form-field creation, and memorandum CRUD. JWTs stay in the current browser session. After API sign-in, it opens Student Forms. The API base defaults to `https://ite-18-backend.onrender.com`; set `NUXT_PUBLIC_API_BASE=` in `.env` to use the browser-only demo instead. For local backend testing, set it to `http://127.0.0.1:3001`.

The Student Forms screens use `GET/POST /api/students`, lookup routes, `GET /api/form-types`, `GET /api/form-types/:id/fields`, `POST /api/form-types/:id/fields`, `GET /api/files`, `POST /api/files`, and `GET /api/files/:id` to create and display records linked to students. The files in this workflow are structured school-form records, not uploaded document binaries.

The Accounts screen can activate/deactivate users through Admin-only `PUT /api/users/:id` updates to `isActive`. The backend checks that an Admin cannot disable their own account or the last active Admin, rejects sign-in for inactive accounts, and invalidates their existing API sessions. Before deploying these API changes to an existing database, apply `ite_18_backend-main/database/migrations/2026-12-14-user-activation.sql`; it adds `users.is_active` with a `TRUE` default.

The memo calendar calls `GET/POST /api/memorandums`, `GET /api/memorandums/:id`, `PATCH /api/memorandums/:id`, and `DELETE /api/memorandums/:id`. The NestJS source includes these routes and entity, but the checked-in `database/schema.sql` and `database/production_schema.sql` do not create the required `memorandums` table. The table must be provisioned before memo persistence can work. Uploaded documents, folders, star/Trash actions, and charts remain browser-local. Student profiles and school-form records are server-backed.

## Run both projects locally

Nuxt and NestJS both default to port 3000, so use separate ports. In the backend's own local environment, run NestJS on port `3001` and allow the Nuxt origin `http://localhost:3000` in its CORS configuration. Do not commit credentials or modify backend settings through this frontend project.

To run the API locally, start NestJS on port `3001` with `PORT=3001` and `CORS_ORIGIN=http://localhost:3000`. The backend defaults to port 3000 and allows origin 5173, so both settings need to match Nuxt's default port. Then start Nuxt and sign in using a username/password already provisioned in the backend database.

Copy `.env.example` to `.env` in this Nuxt project to configure the API client:

```env
NUXT_PUBLIC_API_BASE=http://127.0.0.1:3001
NUXT_PUBLIC_API_PREFIX=/api
```

These values are public connection settings. Never put passwords, database credentials, or JWT signing secrets in `NUXT_PUBLIC_*` variables. When no API base is set, the local demo remains the app's active behavior.

## Connect to a deployed backend

When the backend team has deployed the API, the frontend does not need a local backend process. Get the public API host from the backend team, then set the frontend copy's `.env` to the host only (omit `/api` because the client adds the configured prefix):

```env
NUXT_PUBLIC_API_BASE=https://your-deployed-api-host
NUXT_PUBLIC_API_PREFIX=/api
```

Replace the example host with the exact deployed URL. Save `.env`, stop Nuxt with Ctrl+C, then run `run-dev.cmd` again. Verify the API at `<API base URL>/api/health`.

The deployed backend must allow the exact browser origin in its `CORS_ORIGIN` setting. Use the local URL Nuxt prints in the terminal (usually `http://localhost:3000`, but it can choose another port if 3000 is occupied); for a deployed frontend, the backend team must add the site's public origin and redeploy/restart its service. `localhost` in the frontend setting means the user's own computer, so it cannot point to a backend hosted elsewhere.

## NestJS API contract found in the backend

All routes below are prefixed with `/api`. Successful responses use `{ "status": "success", "data": ..., "message": ..., "meta": ... }`. Errors use `{ "status": "error", "message": "...", "errors": [{"field":"...","message":"..."}] }`.

| Method and route | Current purpose |
|---|---|
| `GET /health` | Public server and database health check. |
| `POST /auth/login` | Public login with `{username,password}`; returns a JWT and basic user data. |
| `GET /auth/me` | Current account; requires `Authorization: Bearer <token>`. |
| `PUT /auth/password` | Change the signed-in user's password with `{oldPassword,newPassword}`. |
| `GET/POST /users`, `GET/PUT/DELETE /users/:id` | Admin user management. Create is an admin operation; there is no public registration or approval-request route. |
| `GET/POST /files`, `GET/PUT/DELETE /files/:id` | School-form records, filtered by `formType`, `schoolYear`, `gradeLevel`, and `section`. Create accepts form type, school year, optional grade/section, and `details`. These are database form records, not uploaded document binaries. Delete is immediate; no Trash/restore route exists. |
| `GET/POST/PUT/DELETE /students...` | Student records; list accepts `search`, `page`, and `limit`. Parent and guardian details use nested student routes. |
| `GET /form-types`, `GET /form-types/:id/fields` | Form definitions and fields. Admins can add/update/delete fields. |
| `GET /genders`, `/mother-tongues`, `/religions`, `/remarks` | Lookup data; some lookup types also have admin CRUD. |
| `GET /activity-logs`, `GET /files/:id/logs` | Admin audit-log views. |
| `GET/POST /memorandums`, `GET/PATCH/DELETE /memorandums/:id` | Create, list, update, and delete memorandums. Mutations require authentication; update/delete are creator-only. The database table is missing from the checked-in SQL schemas and must be provisioned. |

The client mirrors these route families with `auth`, `users`, `schoolForms`, `students`, `formTypes`, `lookups`, `activityLogs`, `memorandums`, and `health` methods. It sends JWTs in the Authorization header and keeps the token in this browser session. There is no server logout route; client logout only clears that saved token, so the JWT remains valid until it expires.

## Features that still need backend support

The current API does not expose endpoints or data models for:

- Folders and folder creation.
- Binary document upload, download, or storage metadata.
- Bulk file upload, download, or deletion.
- Trash and restore.
- File-manager analytics aggregates.
- Public account requests and Admin approval/denial.

The frontend's uploaded-document manager represents binary documents, while NestJS `/files` represents structured school-form data. The new Student Forms screen uses `/files` for the matching form-record workflow. Account creation follows the backend's authorization policy; the existing `POST /users` is admin-only and creates an account directly.

## Safe connection sequence

1. Start the NestJS server on port `3001`, configure its CORS origin for `http://localhost:3000`, and verify `GET /api/health`.
2. Copy `.env.example` to `.env` and set the Nuxt API origin/prefix above.
3. Provision the `memorandums` database table before using memo persistence; the backend source routes already exist. Other listed features still need backend routes/data models before they can be server-backed.
4. Keep the browser demo available until role checks, error states, DTO mapping, and server workflows are verified.

Client-side role display is not authorization. The NestJS server must enforce access rules on every protected route.

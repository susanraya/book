# Developer Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start status -->
_Up to date._
<!-- sdlc:auto:end status -->

<!-- sdlc:auto:start source -->
Generated from commit `edc18d0` · model `claude-sonnet-5`
<!-- sdlc:auto:end source -->

<!-- sdlc:auto:start overview -->
book is a personal bookshelf app built as a monorepo with two generated applications: a React 19 + Vite single-page frontend (the approved, reviewed UI, currently running on seeded sample data) and a NestJS 11 + TypeScript backend API backed by PostgreSQL via Drizzle ORM. The backend exposes auth, shelves and books endpoints behind session-token authentication, auto-creates its own tables on first connection (no migrations yet), and falls back to an in-memory PostgreSQL (PGlite) when no DATABASE_URL is set so it can run end-to-end with no database server. The frontend consumes a generated OpenAPI client and is organized around approved screens, shared UI 'blocks', and brand tokens.
<!-- sdlc:auto:end overview -->

<!-- sdlc:auto:start prerequisites -->
- Node.js 22+ (matches backend/Dockerfile base image)
- npm
- Docker and Docker Compose (for the PostgreSQL service in docker-compose.yml)
- PostgreSQL 16 (optional for local dev; the backend uses an in-memory PostgreSQL when DATABASE_URL is unset)
<!-- sdlc:auto:end prerequisites -->

<!-- sdlc:auto:start setup -->
1. Clone the repository
2. cp .env.example .env and fill in any required values
3. (Optional) Start a local Postgres: docker-compose up -d db
4. cd backend && npm install
5. cd frontend && npm install
6. Start the backend: cd backend && npm run dev
7. Start the frontend in a separate terminal: cd frontend && npm run dev
<!-- sdlc:auto:end setup -->

<!-- sdlc:auto:start run -->
| Name | Command | Description |
|---|---|---|
| backend dev | `cd backend && npm run dev` | Starts the NestJS API with watch mode (nest start --watch) on PORT (default 8000) |
| backend build | `cd backend && npm run build` | Compiles TypeScript to dist/ via tsc -p tsconfig.build.json |
| backend start (production) | `cd backend && npm start` | Runs the compiled server: node dist/main.js |
| backend openapi export | `cd backend && npm run openapi` | Builds the backend and writes the OpenAPI spec via dist/export-openapi.js |
| frontend dev | `cd frontend && npm run dev` | Starts the Vite dev server for the SPA |
| frontend build | `cd frontend && npm run build` | Bundles the app with Vite (no typechecking) |
| frontend preview | `cd frontend && npm run preview` | Serves the production build locally |
| generate API client | `cd frontend && npm run gen:api` | Builds the backend, exports its OpenAPI spec into frontend/src/api/openapi.json, and regenerates frontend/src/api/schema.ts with openapi-typescript |
| start db | `docker-compose up -d db` | Starts a local PostgreSQL 16 container defined in docker-compose.yml |
<!-- sdlc:auto:end run -->

<!-- sdlc:auto:start structure -->
| Path | Purpose |
|---|---|
| `.devcontainer` | VS Code devcontainer configuration for a consistent development environment |
| `.quorq` | Quorq AI SDLC platform metadata (project-start and handoff records) |
| `backend` | NestJS + TypeScript API service |
| `backend/src` | Application source: app bootstrap, feature modules (auth, books, shelves, api), db connection, schema, and shared errors/openapi helpers |
| `backend/tests` | Vitest unit and integration tests, integration tests organized by user story (us001-us014) |
| `backend/reports` | Generated JUnit test reports (e.g. reports/junit/vitest.xml) |
| `frontend` | React 19 + Vite single-page application |
| `frontend/src` | App source: screens, reusable 'blocks' UI components, lib helpers (api, brand, icons, navigate), and the generated API client/schema |
| `frontend/e2e` | Playwright acceptance test specs and support fixtures |
| `frontend/coverage` | Generated Vitest coverage reports (json-summary) |
<!-- sdlc:auto:end structure -->

<!-- sdlc:auto:start conventions -->
- Backend is organized by feature module (auth, books, shelves, api), each with its own controller, service, and DTOs under NestJS's module system
- Every controller handler is decorated with @nestjs/swagger decorators (ApiOperation, response types) so the OpenAPI spec is generated from the code itself
- DTOs use class-validator/class-transformer for request validation and response shaping; errors use a shared ErrorDto
- Authentication is an opaque bearer session token validated by SessionGuard; routes opt out with the @Public() decorator (used on register/sign-in)
- Database tables are Drizzle ORM definitions in schema.ts; db() lazily connects and creates any missing table, with no migration files
- Backend falls back to an in-memory PostgreSQL (PGlite) when DATABASE_URL is not set, used for tests, Playwright e2e boot, and local runs without a database
- Frontend screens live one-per-file under src/screens/, routed from App.tsx; shared presentation components and design tokens live under src/blocks and src/lib
- Frontend API access goes only through the generated client in src/api/client.ts and schema.ts (via npm run gen:api), never raw fetch
- Session token is stored in localStorage and attached as a bearer token on API calls (src/lib/api.ts)
- Tests are colocated with the code they cover (backend tests/unit + tests/integration by user story; frontend *.test.tsx beside components, Playwright specs under e2e/)
<!-- sdlc:auto:end conventions -->

<!-- sdlc:auto:start testing -->
| Name | Command | Description |
|---|---|---|
| backend test | `cd backend && npm test` | Runs backend unit and integration tests with Vitest |
| backend lint | `cd backend && npm run lint` | Runs ESLint over the backend source |
| backend typecheck | `cd backend && npm run typecheck` | Runs tsc --noEmit |
| frontend test | `cd frontend && npm test` | Runs Vitest component tests with coverage/JUnit reporting as configured |
| frontend e2e install | `cd frontend && npm run test:e2e:install` | Installs the Chromium browser Playwright needs |
| frontend e2e | `cd frontend && npm run test:e2e` | Runs Playwright acceptance tests; builds/serves backend and frontend locally unless E2E_BASE_URL is set |
| frontend lint | `cd frontend && npm run lint` | Runs ESLint over the frontend source |
| frontend typecheck | `cd frontend && npm run typecheck` | Runs tsc --noEmit (not part of npm run build) |
<!-- sdlc:auto:end testing -->

<!-- sdlc:auto:start troubleshooting -->
| Problem | Solution |
|---|---|
| Backend starts but data disappears between restarts | No DATABASE_URL is set, so the API is using an in-memory PostgreSQL (PGlite) that keeps nothing. Set DATABASE_URL in .env (e.g. pointing at the docker-compose db service) to persist data. |
| Frontend requests to the API are blocked by CORS | Set ALLOWED_ORIGINS to include the frontend's origin; by default only http://localhost:5173 and http://127.0.0.1:5173 are allowed. |
| Frontend can't reach the backend | Set VITE_API_BASE_URL to the backend's URL; it defaults to http://localhost:8000. |
| npm run test:e2e fails immediately with missing browser errors | Run npm run test:e2e:install first to fetch the Chromium build Playwright needs. |
| npm run build succeeds but tsc --noEmit fails separately | This is expected per frontend/README.md: build does not typecheck. Run npm run typecheck and fix reported issues before treating the app as production-ready. |
| Sessions unexpectedly require signing in again | Sessions expire after SESSION_INACTIVITY_TIMEOUT_SECONDS of inactivity (default 900s) and are rejected afterward; sign in again to get a new token. |
<!-- sdlc:auto:end troubleshooting -->

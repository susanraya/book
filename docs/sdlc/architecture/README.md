# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:overview

Approved architecture (version 1) for a lightweight personal bookshelf app: React 19 SPA, NestJS 11 REST API, PostgreSQL 16 on AWS, with opaque bearer-token sessions and database-enforced data isolation and capacity limits.

Status: approved, version 1. Summary as given: self-registration with bcrypt-hashed passwords; sign-in issues an opaque server-side session token sent as a Bearer header (no cookies, since SPA and API are on separate origins); PostgreSQL enforces unique shelf name per user, cascade deletion of a shelf's books, and per-user row ownership so another user's data is not found; a server-side MAX_BOOKS_PER_SHELF setting (default 50) caps shelf size.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-016, US-017, US-018

### ARCH-COMP-WEB · approved · source: architecture:component:web

React 19 single-page app providing sign-in/sign-up, the personal library of shelves, and a shelf's book list with add/toggle-read/delete actions.

Responsive SPA; stores the session token and sends it as 'Authorization: Bearer' on every API call; shows only the sign-in page when no valid token is present. Reads API base URL from VITE_API_BASE_URL.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-016

### ARCH-COMP-API · approved · source: architecture:component:api

NestJS 11 REST API handling registration, sign-in/sign-out, session validation, and all shelf and book operations.

Enforces input validation, per-user ownership (returns not-found on cross-user access rather than revealing existence), shelf capacity enforcement, and bcrypt password hashing. Built with NestJS controllers, guards, and DTO validation.

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-016, US-017

### ARCH-COMP-DB · approved · source: architecture:component:db

PostgreSQL 16 durable store for users, sessions, shelves and books, enforcing core invariants as database constraints.

Enforces unique shelf name per user, cascade delete of a shelf's books when the shelf is deleted, and row-level ownership columns used for per-user isolation.

**Related:** US-006, US-013, US-014, US-018

### ARCH-CP-AUTH · approved · source: architecture:critical_path:registration_signin

Registration and sign-in use an opaque token session rather than cookies, since the SPA and API run on separate origins.

Registration: API rejects empty fields and duplicate emails, hashes the password with bcrypt, and stores the user. Sign-in: API verifies the password, creates a session row with an opaque random token and expiry, and returns the token in the response body; the SPA stores it and sends it as 'Authorization: Bearer' on later calls. Sign-in failures use a generic message (does not reveal whether the email exists).

**Related:** US-001, US-002

### ARCH-CP-ISOLATION · approved · source: architecture:critical_path:authenticated_isolation

Every protected request is authenticated via bearer token and every query is scoped to the owning user, so another user's row is simply not found.

A guard looks up the session from the Authorization header, rejects missing or expired tokens with 401, and loads the owning user. Service methods scope every shelf and book query by owner id; cross-user access returns 404 rather than revealing the row exists.

**Related:** US-013, US-014

### ARCH-CP-CAPACITY · approved · source: architecture:critical_path:add_book_capacity

Adding a book requires a non-empty title and author on a shelf the user owns, and is blocked once the shelf reaches the MAX_BOOKS_PER_SHELF setting.

The service counts the shelf's books inside a transaction and blocks the insert with a shelf-is-full error when the count has reached the server-side MAX_BOOKS_PER_SHELF setting (default 50); otherwise it inserts the book as not-read.

**Related:** US-007, US-008, US-015, US-016, US-017

### ARCH-DATA-MODEL · approved · source: architecture:entities

Four tables: users, sessions, shelves, and books, with ownership and uniqueness enforced at the database level.

users: id, email, password_hash, created_at. sessions: id, user_id, token, expires_at, created_at. shelves: id, user_id, name, created_at. books: id, shelf_id, title, author, is_read, created_at. Unique shelf name per user and per-user ownership columns are enforced as constraints; books cascade-delete with their shelf.

**Related:** US-006, US-013, US-014, US-018

### ARCH-API-SURFACE · approved · source: architecture:endpoints

Eleven REST endpoints cover auth (register/sign-in/sign-out) and shelf/book CRUD, all scoped to the authenticated owner.

POST /auth/register (400 empty fields, 409 duplicate email, bcrypt-hashed); POST /auth/sign-in (opaque token in body, generic failure message); POST /auth/sign-out (revokes token server-side); GET /shelves (own shelves only); POST /shelves (name 1-100 chars, unique per user); PATCH /shelves/:id (rename, same rules); DELETE /shelves/:id (deletes shelf and its books); GET /shelves/:id/books (newest-first, title/author/read status, empty list when none); POST /shelves/:id/books (required title+author, starts not-read, blocked when shelf full); PATCH /books/:id (toggle read/not-read); DELETE /books/:id (delete owned book).

**Related:** US-001, US-002, US-003, US-004, US-005, US-006, US-007, US-008, US-009, US-010, US-011, US-012, US-013, US-014, US-015, US-016, US-017

### ARCH-DEPLOY-TOPOLOGY · approved · source: architecture:deployment_nodes

Three deployment nodes on AWS: a static SPA host, a containerized API, and a managed PostgreSQL database.

Web SPA Host: React static site on S3 + CloudFront serving static assets. API Service: NestJS container on AWS ECS Fargate, Node.js 20. Database: Amazon RDS for PostgreSQL 16. Single region, with encryption at rest and in transit per the technology decisions.

**Related:** US-018

### ARCH-TECH-STACK · approved · source: architecture:technology_decisions

Approved stack: React 19 frontend, NestJS 11 backend, PostgreSQL 16 database, all on AWS.

Frontend: React 19 (alternatives considered: Vue, Svelte) - responsive SPA served from its own origin, reads VITE_API_BASE_URL, stores the opaque session token for the Authorization header. Backend: NestJS 11 (alternatives: Express, Fastify) - modular controllers, guards and DTO validation for auth, ownership isolation and capacity enforcement. Database: PostgreSQL 16 (alternatives: MySQL, SQLite) - enforces per-user unique shelf names, cascade deletion of books with a shelf, and row-ownership isolation as constraints. Cloud: AWS (alternatives: GCP, Azure) - RDS hosts PostgreSQL, a container runs the API, SPA served from S3/CloudFront, single region, encryption at rest and in transit.

**Related:** US-018
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | React Web SPA | React 19 | Responsive single-page UI for sign-in/sign-up, the personal library of shelves, and a shelf's books with add/toggle-read/delete actions. Stores the session token and sends it as Authorization: Bearer on every API call. Shows only the sign-in page when no valid token is present. | api |
| api | NestJS API | NestJS 11 | REST API handling registration, sign-in/sign-out, session validation, and all shelf and book operations. Enforces validation, per-user ownership (not-found on cross-user access), shelf capacity, and password hashing. | db |
| db | PostgreSQL Database | PostgreSQL 16 | Durable storage for users, sessions, shelves and books. Enforces unique shelf name per user, cascade delete of books with their shelf, and row-level ownership columns for isolation. | — |

```mermaid
graph TD
  c_web["React Web SPA"]
  c_api["NestJS API"]
  c_db["PostgreSQL Database"]
  c_web --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Registration and sign-in with opaque token session

A visitor registers with email and password; the API rejects empty fields and duplicate emails, hashes the password with bcrypt, and stores the user. On sign-in the API verifies the password, creates a session row with an opaque random token and expiry, and returns the token in the response body. The SPA stores it and sends it as Authorization: Bearer on later calls. Sign-in failures use a generic message.

- **Components:** web, api, db
- **Modules:** AuthModule, AuthController, AuthService, SessionService, UsersRepository
- **Key functions:** register(email, password), signIn(email, password), hashPassword(password), verifyPassword(password, hash), createSession(userId), signOut(token)

```mermaid
sequenceDiagram
  participant W as Web SPA
  participant A as NestJS API
  participant D as PostgreSQL
  W->>A: POST /auth/sign-in email password
  A->>D: SELECT user by email
  D-->>A: user row or none
  A->>A: verify bcrypt hash
  A->>D: INSERT session opaque token and expiry
  D-->>A: session stored
  A-->>W: 200 token in body
  W->>W: store token for Authorization header
```

### Authenticated request with per-user isolation

Every protected request carries Authorization: Bearer <token>. A guard looks up the session, rejects missing or expired tokens as 401, and loads the owning user. Service methods scope every shelf and book query by owner id, so another user's row is simply not found (404), never revealed.

- **Components:** web, api, db
- **Modules:** SessionGuard, ShelvesController, ShelvesService, BooksController, BooksService
- **Key functions:** validateToken(token), getShelfForOwner(userId, shelfId), getBookForOwner(userId, bookId), requireActiveSession(request)

```mermaid
sequenceDiagram
  participant W as Web SPA
  participant A as NestJS API
  participant D as PostgreSQL
  W->>A: GET /shelves/:id/books Bearer token
  A->>D: SELECT session by token not expired
  D-->>A: session with user id
  A->>D: SELECT books where shelf owner is user id
  D-->>A: rows or empty
  A-->>W: 200 books newest-first or 404 not found
```

### Add a book with capacity enforcement

Adding a book requires a non-empty title and author on a shelf the user owns. The service counts the shelf's books inside a transaction and blocks the insert with a shelf-is-full error when the count has reached the server-side MAX_BOOKS_PER_SHELF setting; otherwise it inserts the book as not-read.

- **Components:** web, api, db
- **Modules:** BooksController, BooksService, ConfigService, BooksRepository
- **Key functions:** addBook(userId, shelfId, title, author), countBooksOnShelf(shelfId), getMaxBooksPerShelf()

```mermaid
sequenceDiagram
  participant W as Web SPA
  participant A as NestJS API
  participant D as PostgreSQL
  W->>A: POST /shelves/:id/books title author Bearer token
  A->>D: BEGIN then SELECT shelf for owner
  D-->>A: shelf or none
  A->>D: SELECT count books on shelf
  D-->>A: current count
  A->>A: compare count to MAX_BOOKS_PER_SHELF
  A->>D: INSERT book not-read then COMMIT
  A-->>W: 201 book or 409 shelf is full
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Host | React static site (S3 + CloudFront) | Static assets | CDN edge caching | dev |
| API Service | NestJS container on AWS (ECS Fargate) | Node.js 20 | 1 task for dev, horizontal via task count | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance (dev), vertical scaling | dev |

| Source | Target | Protocol |
|---|---|---|
| Web SPA Host | API Service | HTTPS |
| API Service | Database | PostgreSQL/TLS |

```mermaid
graph LR
  n_Web_SPA_Host["Web SPA Host<br/>React static site (S3 + CloudFront)"]
  n_API_Service["API Service<br/>NestJS container on AWS (ECS Fargate)"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Web_SPA_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"PostgreSQL/TLS"| n_Database
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | React 19 | [ADR-0001](adr/frontend.md) |
| Backend | NestJS 11 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->

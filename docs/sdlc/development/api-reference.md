# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/register | postAuthRegister | `backend/src/auth/auth.controller.ts:41` | — |
| POST | /auth/sign-in | postAuthSignIn | `backend/src/auth/auth.controller.ts:56` | — |
| POST | /auth/sign-out | postAuthSignOut | `backend/src/auth/auth.controller.ts:73` | — |
| DELETE | /books/{id} | deleteBooksId | `backend/src/api/api.controller.ts:95` | — |
| PATCH | /books/{id} | patchBooksId | `backend/src/api/api.controller.ts:84` | — |
| GET | /health | health | `backend/src/health.controller.ts:9` | — |
| GET | /shelves | getShelves | `backend/src/api/api.controller.ts:21` | — |
| POST | /shelves | postShelves | `backend/src/api/api.controller.ts:31` | — |
| DELETE | /shelves/{id} | deleteShelvesId | `backend/src/api/api.controller.ts:52` | — |
| PATCH | /shelves/{id} | patchShelvesId | `backend/src/api/api.controller.ts:41` | — |
| GET | /shelves/{id}/books | getShelvesIdBooks | `backend/src/api/api.controller.ts:63` | — |
| POST | /shelves/{id}/books | postShelvesIdBooks | `backend/src/api/api.controller.ts:74` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /books/:id
- DELETE /shelves/:id
- GET /shelves/:id/books
- PATCH /books/:id
- PATCH /shelves/:id
- POST /shelves/:id/books

**Code only:**

- DELETE /books/{id}
- DELETE /shelves/{id}
- GET /shelves/{id}/books
- PATCH /books/{id}
- PATCH /shelves/{id}
- POST /shelves/{id}/books
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `757d408`
<!-- sdlc:auto:end source -->

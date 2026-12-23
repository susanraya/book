# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/register | postAuthRegister | `backend/src/auth/auth.controller.ts:42` | — |
| POST | /auth/sign-in | postAuthSignIn | `backend/src/auth/auth.controller.ts:57` | — |
| POST | /auth/sign-out | postAuthSignOut | `backend/src/auth/auth.controller.ts:80` | — |
| DELETE | /books/{id} | deleteBooksId | `backend/src/books/books.controller.ts:96` | — |
| PATCH | /books/{id} | patchBooksId | `backend/src/books/books.controller.ts:77` | — |
| GET | /health | health | `backend/src/health.controller.ts:9` | — |
| GET | /shelves | getShelves | `backend/src/shelves/shelves.controller.ts:35` | — |
| POST | /shelves | postShelves | `backend/src/shelves/shelves.controller.ts:51` | — |
| DELETE | /shelves/{id} | deleteShelvesId | `backend/src/shelves/shelves.controller.ts:89` | — |
| PATCH | /shelves/{id} | patchShelvesId | `backend/src/shelves/shelves.controller.ts:70` | — |
| GET | /shelves/{id}/books | getShelvesIdBooks | `backend/src/books/books.controller.ts:60` | — |
| POST | /shelves/{id}/books | postShelvesIdBooks | `backend/src/books/books.controller.ts:41` | — |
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
Generated from commit `ab6d83a`
<!-- sdlc:auto:end source -->

# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Individual end-users self-register with email and password, sign in, and sign out; email is the unique login identifier and passwords are stored hashed. Signed-out visitors see only the sign-in page, and no password reset/recovery/email verification exists since email is out of scope.

Goal: Account Registration and Access. Covers self-registration, sign-in, sign-out/session expiry, restricting signed-out visitors to the sign-in page, and explicitly documenting that account recovery is not provided.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Signed-in users manage their own shelves: create, view, rename, and delete them. Shelf names are at most 100 characters and unique per user (duplicates rejected as 'taken'); deleting a shelf also deletes its books; each shelf caps at MAX_BOOKS_PER_SHELF (default 50, server-side global setting).

Goal: Shelf Management. Same naming/uniqueness rules apply to create and rename. Capacity limit is enforced uniformly for all users via a single server-side configuration value.

**Related:** US-006, US-007, US-008, US-009, US-010

### EPIC-003 · approved · source: planning:EPIC-003

Within a shelf, signed-in users add books with required title and author, view the shelf's books newest-first with title/author/read status, toggle read/not-read, and delete books. Book cover uploads are explicitly out of scope.

Goal: Book Management. Newest-first ordering is by when the book was added; new books default to not-read.

**Related:** US-011, US-012, US-013, US-014

### EPIC-004 · approved · source: planning:EPIC-004

All data is strictly isolated per user: a user can see and modify only their own shelves and books, with any access attempt on another user's data treated as not found. No account self-deletion, admin/role features, or shelf sharing are included.

Goal: Data Isolation and Privacy. Scope is limited to individual self-service use for the MVP.

**Related:** US-015, US-016

### EPIC-005 · approved · source: planning:EPIC-005

The product is a responsive web application only (no native app) that also serves mobile browsers, backed by PostgreSQL, free to use with no payments, served to a single general region under standard data-protection practices with no special regulatory regime assumed.

Goal: Platform and Service Characteristics.

**Related:** US-017, US-018

### SPRINT-1 · approved · source: planning:Sprint 1

Sprint 1 targets the Account Registration and Access epic with a capacity of 30 points.

Plan v1 (approved). Items: US-001 Self-register with email and password (3 pts, backend-agent); US-002 Sign in to my account (3 pts, backend-agent); US-003 Sign out and end my session (2 pts, backend-agent); US-004 Signed-out visitors see only the sign-in page (3 pts, frontend-agent).

**Related:** EPIC-001, US-001, US-002, US-003, US-004

### SPRINT-2 · approved · source: planning:Sprint 2

Sprint 2 targets the Shelf Management epic with a capacity of 30 points.

Plan v1 (approved). Items: US-007 Create a shelf (3 pts, backend-agent); US-006 View my personal library of shelves (3 pts, frontend-agent); US-010 Blocked from exceeding shelf capacity (3 pts, backend-agent); US-008 Rename a shelf (3 pts, backend-agent); US-009 Delete a shelf and its books (3 pts, backend-agent).

**Related:** EPIC-002, US-006, US-007, US-008, US-009, US-010

### SPRINT-3 · approved · source: planning:Sprint 3

Sprint 3 targets the Book Management epic with a capacity of 30 points.

Plan v1 (approved). Items: US-011 Add a book to a shelf (3 pts, backend-agent); US-012 View a shelf's books newest-first (3 pts, frontend-agent); US-013 Mark a book read or not-read (2 pts, backend-agent); US-014 Delete a book (2 pts, backend-agent).

**Related:** EPIC-003, US-011, US-012, US-013, US-014

### SPRINT-4 · approved · source: planning:Sprint 4

Sprint 4 covers non-functional requirements and validation across data isolation, platform characteristics, and scope-boundary confirmations, with a capacity of 30 points.

Plan v1 (approved). Items: US-015 Access only my own shelves and books (5 pts, security-agent); US-017 Use the app on mobile and desktop browsers (3 pts, frontend-agent); US-005 Account recovery is not provided (1 pt, qa-agent); US-016 No admin, roles, account deletion, or sharing (1 pt, qa-agent); US-018 Free to use with no payments (1 pt, qa-agent). Note: EPIC-004 and EPIC-005 epics have no dedicated sprint items beyond those listed here; their remaining stories (US-016, US-018 etc.) are covered in this sprint.

**Related:** US-015, US-017, US-005, US-016, US-018
<!-- sdlc:auto:end narrative -->

# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Individual end-users self-register with email and password, sign in, and sign out, with email as the unique login identifier and passwords stored securely hashed.

Signed-out visitors see only the sign-in page. Because email/notifications are out of scope, there is no password reset, email verification, or account recovery.

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Signed-in users manage their own shelves: creating, viewing, renaming, and deleting them, with unique names up to 100 characters per user.

Deleting a shelf also deletes the books on it. A shelf holds at most MAX_BOOKS_PER_SHELF books, a server-side configuration value defaulting to 50 and applying uniformly to everyone.

**Related:** US-006, US-007, US-008, US-009, US-010

### EPIC-003 · approved · source: planning:EPIC-003

Within a shelf, signed-in users add books with a required title and author, view them newest-first with read status, toggle read/not-read, and delete books.

Books are ordered by when they were added, most recent first. Book cover image uploads are out of scope.

**Related:** US-011, US-012, US-013, US-014

### EPIC-004 · approved · source: planning:EPIC-004

All data is strictly isolated per user; a user can see and modify only their own shelves and books, with other users' data treated as not found.

There is no account self-deletion, no admin or role features, and no sharing of shelves between users.

**Related:** US-015, US-016

### EPIC-005 · approved · source: planning:EPIC-005

The product is a responsive web application only, backed by PostgreSQL, free to use with no payments, served to a single general region under standard data-protection practices.

No native mobile or desktop app is provided; the responsive web interface also serves mobile browsers. No special regulatory regime is assumed.

**Related:** US-017, US-018
<!-- sdlc:auto:end narrative -->

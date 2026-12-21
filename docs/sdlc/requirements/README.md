# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-STACK-001 · approved · source: requirements:technology-stack

Approved technology stack fixed by the product owner; the design must use exactly these, no substitutions.

Backend: NestJS 11. Cloud: AWS, single-region, with a web server and one managed PostgreSQL database (e.g. RDS), standard data-protection practices, no special regulatory setup. Database: PostgreSQL 16, chosen because the data is relational (users own shelves, shelves own books) and the app needs guarantees it enforces directly: a unique shelf name per user, and atomic cascade deletion of a shelf's books; row ownership columns give per-user isolation. Frontend: React 19, serving a small set of interactive screens (sign-in/sign-up, shelf list, a shelf's books with add/toggle/delete) as a responsive web UI for mobile and desktop browsers, since no native mobile app is in scope.

### REQ-SCOPE-001 · approved · source: requirements:scope

Defines the lightweight delivery's in-scope capabilities and explicit exclusions.

In scope: email/password self-registration; sign-in and sign-out; sign-in page as the only view for signed-out visitors; create/rename/delete shelves with name 1-100 chars, unique per user; add/view/mark-read/delete books; shelf capacity blocked via server-side MAX_BOOKS_PER_SHELF (default 50, applies to everyone) with a 'shelf is full' message; books listed newest-first by add time; strict per-user privacy (another user's data is not found); responsive web interface for mobile and desktop; free to use with no payments; served to a single region under standard data-protection practices. Out of scope: email/notifications, payments, file uploads (e.g. book cover images), password reset, email verification, account recovery, account self-deletion, admin/role features, and shelf sharing.

### REQ-FEAT-001 · approved · source: requirements:sign-in-accounts

Requirements covering self-registration, sign-in, sign-out, restricted access for signed-out visitors, and the deliberate absence of account recovery.

Self-register with email and password: email becomes the unique login identifier; registration rejected if the email is already in use, or if either email or password is empty. Sign in: a registered user signing in with correct credentials is taken to their personal library; a wrong email or password is rejected with a generic message that does not reveal whether the email exists. Sign out: ends the session and returns the user to the sign-in page. Signed-out visitors see only sign-in: anyone not signed in sees only the sign-in page, and any request for a shelf, book, or library page shows no library content and redirects to sign-in. No account recovery: there is no password reset, email verification, or account recovery; a user who cannot sign in has no recovery option.

### REQ-FEAT-002 · approved · source: requirements:my-shelves

Requirements covering viewing, creating, renaming, and deleting shelves, and enforcing the per-shelf book capacity.

View my library of shelves: a signed-in user sees only their own shelves and can select one to view its books; an empty state invites creating the first shelf when none exist. Create a shelf: name must be 1-100 characters; a name matching an existing shelf of the same user is rejected as taken; an empty or over-length name is rejected with a message that the name is required and must be at most 100 characters. Rename a shelf: same rules as creation (1-100 characters, not matching another of the user's shelves); duplicate, empty, or over-length names are rejected. Delete a shelf and its books: deleting a shelf also removes all books on it, and neither appears anywhere in the library afterward. Full shelf message: when a shelf holds the maximum number of books, adding another is blocked with a 'shelf is full' message; the maximum is a single server-side setting (default 50) applying to every user.

### REQ-FEAT-003 · approved · source: requirements:books-on-a-shelf

Requirements covering adding, viewing, toggling read status, and deleting books on a shelf.

Add a book to a shelf: requires a non-empty title and author; the book starts as not-read; rejected if title or author is missing, or if the shelf is already full. View books newest-first: books on a shelf are ordered by when each was added, most recent first, showing title, author, and read status; a shelf with no books shows an empty state. Mark a book read or not-read: toggles status between read and not-read, with the updated status reflected in the shelf's book list. Delete a book: removes it from the shelf so it no longer appears in the book list.

### REQ-FEAT-004 · approved · source: requirements:account-and-data-scope

Requirements confirming the product is individual self-service only, with no sharing, admin features, or account deletion, and is free to use.

Individual self-service only: no shelf sharing, no admin or role management, and no option for a user to delete their own account. Free to use: registering, creating shelves, and managing books never request payment, subscription, or billing of any kind.

### NFR-001 · approved · source: requirements:NFR-001

Passwords must be stored only as secure hashes, never in readable form.

[security] Account passwords are never stored in readable form; they are kept only as secure hashes so a person reading stored data cannot recover the passwords.

### NFR-002 · approved · source: requirements:NFR-002

Sessions end on sign-out and on reaching a configured inactivity expiry.

[security] A signed-in session ends when the user signs out and also when it reaches its configured inactivity expiry. After that the user is treated as signed out and must sign in again to see any library content.

### NFR-003 · approved · source: requirements:NFR-003

Sign-in failures use a generic message that does not reveal whether an email is registered.

[security] When sign-in is rejected, the user is shown a generic failure message that does not indicate whether the submitted email address belongs to an existing account.

### NFR-004 · approved · source: requirements:NFR-004

Each user's shelves and books are strictly private; other users' data is treated as not found.

[privacy] A user can view and change only their own shelves and books. Any attempt to reach another user's shelf or book is treated as not found, so no other user's data is revealed or changed.

### NFR-005 · approved · source: requirements:NFR-005

The web interface must be responsive across mobile and desktop browser viewports.

[compatibility] The web interface adapts its layout to both mobile-sized and desktop-sized browser viewports, and all core actions for shelves and books remain usable without a native app.

### NFR-006 · approved · source: requirements:NFR-006

The product serves a single general region under standard data-protection practices, with no special regulatory regime assumed.

[compliance] The product is served to a single general region under standard data-protection practices; no industry-specific regulatory regime (e.g. HIPAA, PCI) is named or assumed by this requirement set.

### NFR-007 · approved · source: requirements:NFR-007

Accepted risk: no password reset or account recovery exists, since email is out of scope.

[availability, accepted risk] Because email/notifications are out of scope, there is deliberately no password reset, email verification, or account recovery. A user who forgets their password cannot regain access to that account.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-21

**Capabilities in scope:** Email and password self-registration, Sign in and sign out, Sign-in page as the only view for signed-out visitors, Create a shelf with a name up to 100 characters, Reject a duplicate shelf name as "taken" per person, Add a book with required title and author to a shelf, View a shelf's books newest-first with title, author and read status, Mark a book read or not-read, Delete a book, Rename a shelf under the same length and uniqueness rules, Delete a shelf and the books on it, Block adding to a full shelf with a "shelf is full" message, Keep each person's shelves and books private, treating others' as not found, Personal library view of a person's shelves, Email address used as the unique login identifier, Passwords stored securely hashed, No password reset or email verification, and no account recovery, Maximum books per shelf set server-side, default 50, for everyone, "Newest first" ordered by when a book was added, Free to use with no payments of any kind, Responsive web interface that also serves mobile browsers, No account self-deletion, no admin or role features, and no shelf sharing, Served to a single region under standard data-protection practices

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | NestJS | — |
| cloud | AWS | A single-region personal app with a web server and one PostgreSQL database is squarely within AWS's standard offering (managed Postgres via RDS, a container or small server for the app). It serves your one general region with standard data-protection practices and scales quietly as your user count grows, with no special regulatory setup needed. |
| database | PostgreSQL | You named PostgreSQL yourself, and it fits: your data is plainly relational (users own shelves, shelves own books), and you need guarantees it enforces directly — a unique shelf name per user, and deleting a shelf reliably removing its books in one transaction. Row ownership columns give you the per-user isolation your requirements demand. |
| frontend | React | Your app is a handful of screens — a sign-in/sign-up page, a list of shelves, and the books on a shelf with add/toggle/delete actions. React handles this interactive, per-click updating (marking a book read, deleting it) cleanly and is the most widely known option, so you will never struggle to find someone to maintain it. Because you ruled out a native mobile app, a responsive React web UI is exactly what serves your mobile browsers. |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account Registration and Access

Individual end-users self-register with an email address and password, sign in, and sign out. Email is the unique login identifier and passwords are stored securely hashed. Signed-out visitors see only the sign-in page. Because email/notifications are out of scope, there is no password reset, email verification, or account recovery.

### US-001: Self-register with email and password

**Priority:** critical

> As a new visitor, I want to create an account using my email address and a password, so that I can start managing my own private bookshelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am a signed-out visitor on the registration form | I submit a valid email address that is not already registered together with a password | my account is created with the email as my unique login identifier, my password is stored only in securely hashed form, and I am able to sign in |
| AC-002 | I am registering | I submit an email address that is already registered to an account | registration is rejected and I am told the email is already in use, and no duplicate account is created |
| AC-003 | I am registering | I submit with the email or the password field empty | registration is rejected and I am told both email and password are required |

### US-002: Sign in to my account

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can access my private library.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I submit my correct email and password on the sign-in page | I am signed in and taken to my personal library view |
| AC-005 | I am on the sign-in page | I submit an email/password combination that does not match a stored account | sign-in is rejected with a generic message that does not reveal whether the email exists, and I remain signed out |

### US-003: Sign out and end my session

**Priority:** high

> As a signed-in user, I want to sign out, so that my session ends and others cannot use my account on this device.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am signed in | I choose to sign out | my session is ended and I am returned to the sign-in page |
| AC-007 | I have signed out | I try to open a library page using the ended session | I am treated as a signed-out visitor and shown only the sign-in page |
| AC-008 | I am signed in and inactive | my session reaches its configured expiry | the session is no longer valid and I must sign in again to continue |

### US-004: Signed-out visitors see only the sign-in page

**Priority:** critical

> As a signed-out visitor, I want to be shown only the sign-in page, so that no library content is exposed to anyone who is not signed in.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I am not signed in | I request any shelf, book, or library page | I am not shown any library content and am directed to the sign-in page instead |

### US-005: Account recovery is not provided

**Priority:** low

> As a user who cannot sign in, I want clear expectations that recovery is unavailable, so that I understand there is no password reset or email verification flow.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | the product has no email capability (email/notifications are out of scope) | I look for a way to reset a forgotten password, verify my email, or recover my account | no such option is offered, consistent with the assumption that account recovery is not provided |

## EPIC-002: Shelf Management

Signed-in users manage their own shelves: creating, viewing, renaming, and deleting them. Shelf names are at most 100 characters and must be unique per user; duplicates are rejected as "taken". The same rules apply to renaming. Deleting a shelf also deletes the books on it. A shelf holds at most MAX_BOOKS_PER_SHELF books (server-side configuration value, default 50, applying to everyone).

### US-006: View my personal library of shelves

**Priority:** high

> As a signed-in user, I want to see a list of my own shelves, so that I can navigate my library and pick a shelf to work with.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am signed in with one or more shelves | I open my personal library view | I see only my own shelves listed and can select one to view its books |
| AC-012 | I am signed in and have no shelves yet | I open my personal library view | I see an empty state inviting me to create my first shelf |

### US-007: Create a shelf

**Priority:** critical

> As a signed-in user, I want to create a shelf with a name, so that I can organise my books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-013 | I am signed in | I create a shelf with a name between 1 and 100 characters that I do not already use | the shelf is created in my library and appears in my shelf list |
| AC-014 | I already have a shelf with a given name | I try to create another shelf with that same name | creation is rejected and I am told the name is taken |
| AC-015 | I am creating a shelf | I submit an empty name or a name longer than 100 characters | creation is rejected and I am told the name is required and must be at most 100 characters |

### US-008: Rename a shelf

**Priority:** medium

> As a signed-in user, I want to rename an existing shelf, so that I can correct or update its name.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I own a shelf | I rename it to a name between 1 and 100 characters that I do not already use on another shelf | the shelf's name is updated |
| AC-017 | I own a shelf | I rename it to a name that matches another of my shelves | the rename is rejected and I am told the name is taken |
| AC-018 | I own a shelf | I rename it to an empty name or a name longer than 100 characters | the rename is rejected and I am told the name is required and must be at most 100 characters |

### US-009: Delete a shelf and its books

**Priority:** medium

> As a signed-in user, I want to delete a shelf, so that I can remove collections I no longer need.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I own a shelf that contains books | I delete the shelf | the shelf and all books on it are removed from my library |
| AC-020 | I have deleted a shelf | I view my library afterwards | the deleted shelf and its books no longer appear anywhere in my library |

### US-010: Blocked from exceeding shelf capacity

**Priority:** high

> As a signed-in user, I want to be told when a shelf is full, so that I understand why I cannot add more books to it.

| ID | Given | When | Then |
|---|---|---|---|
| AC-021 | a shelf already holds MAX_BOOKS_PER_SHELF books (server-side configured value, default 50 for all users) | I try to add another book to that shelf | the add is blocked and I am shown a "shelf is full" message, and no book is added |
| AC-022 | the MAX_BOOKS_PER_SHELF configuration value is changed server-side | any user adds books | the new limit applies uniformly to all users, since it is a global server-side setting and not a per-user or per-shelf setting |

## EPIC-003: Book Management

Within a shelf, signed-in users add books with a required title and required author, view the shelf's books newest-first (ordered by when the book was added) showing title, author and read status, toggle a book between read and not-read, and delete books. Book cover image uploads are out of scope.

### US-011: Add a book to a shelf

**Priority:** critical

> As a signed-in user, I want to add a book with a title and author to one of my shelves, so that I can record what is on my shelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I own a shelf that is not full | I add a book providing a non-empty title and a non-empty author | the book is added to that shelf and marked as not-read by default |
| AC-024 | I am adding a book | I submit with the title or the author missing | the add is rejected and I am told title and author are both required |

### US-012: View a shelf's books newest-first

**Priority:** high

> As a signed-in user, I want to see the books on a shelf newest-first with title, author and read status, so that I can review my collection with the most recent additions on top.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | I own a shelf with several books added at different times | I view that shelf | the books are listed ordered by when they were added, most recently added first, each showing title, author and read status |
| AC-026 | I own a shelf with no books | I view that shelf | I see an empty state indicating there are no books yet |

### US-013: Mark a book read or not-read

**Priority:** medium

> As a signed-in user, I want to toggle a book between read and not-read, so that I can track what I have read.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I own a book currently marked not-read | I mark it as read | its read status becomes read and the change is shown in the shelf's book list |
| AC-028 | I own a book currently marked read | I mark it as not-read | its read status becomes not-read and the change is shown in the shelf's book list |

### US-014: Delete a book

**Priority:** medium

> As a signed-in user, I want to delete a book from a shelf, so that I can remove books I no longer want to track.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I own a book on one of my shelves | I delete it | the book is removed from the shelf and no longer appears in the shelf's book list |

## EPIC-004: Data Isolation and Privacy

All data is strictly isolated per user. A user can see and modify only their own shelves and books; any attempt to access another user's shelf or book is treated as not found. There is no account self-deletion, no admin or role features, and no sharing of shelves between users.

### US-015: Access only my own shelves and books

**Priority:** critical

> As a signed-in user, I want my shelves and books kept private to me, so that no other user can see or change my library.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | a shelf belongs to another user | I attempt to view, rename, delete, or add a book to that shelf | the request is treated as not found and no data is revealed or changed |
| AC-031 | a book belongs to another user | I attempt to view, mark read/not-read, or delete that book | the request is treated as not found and no data is revealed or changed |

### US-016: No admin, roles, account deletion, or sharing

**Priority:** low

> As a product stakeholder, I want the scope limited to individual self-service use, so that the MVP excludes administration, roles, self-deletion, and sharing.

| ID | Given | When | Then |
|---|---|---|---|
| AC-032 | the product is scoped to individual users only | a user looks for shelf-sharing, admin/role management, or an option to delete their own account | no such features are present, consistent with the confirmed assumptions |

## EPIC-005: Platform and Service Characteristics

The product is a responsive web application only (no native mobile/desktop app) that also serves mobile browsers, backed by PostgreSQL. It is free to use with no payments of any kind, and is served to a single general region under standard data-protection practices with no special regulatory regime assumed.

### US-017: Use the app on mobile and desktop browsers

**Priority:** medium

> As a user, I want a responsive web interface, so that I can use my library comfortably on a phone or a computer.

| ID | Given | When | Then |
|---|---|---|---|
| AC-033 | I open the web application on a mobile-sized browser viewport | I sign in and navigate my shelves and books | the layout adapts responsively and all core actions remain usable without a native app |
| AC-034 | I open the web application on a desktop-sized browser viewport | I navigate my shelves and books | the layout adapts responsively and all core actions remain usable |

### US-018: Free to use with no payments

**Priority:** low

> As a user, I want the app to be free, so that I can use all features without any charge.

| ID | Given | When | Then |
|---|---|---|---|
| AC-035 | I am using the application | I register, create shelves, and manage books | no payment, subscription, or billing is ever requested, since the app is free to use with no payments of any kind |
<!-- sdlc:auto:end epics -->

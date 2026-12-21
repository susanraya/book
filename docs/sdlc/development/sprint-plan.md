# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

EPIC-001 Account Registration and Access

Capacity: 30 points · Committed: 11

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Self-register with email and password | 3 | backend-agent | — |
| US-002 | Story | Sign in to my account | 3 | backend-agent | US-001 |
| US-003 | Story | Sign out and end my session | 2 | backend-agent | US-002 |
| US-004 | Story | Signed-out visitors see only the sign-in page | 3 | frontend-agent | US-002, US-003 |

## Sprint 2: Sprint 2

EPIC-002 Shelf Management

Capacity: 30 points · Committed: 18

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-007 | Story | Create a shelf | 3 | backend-agent | US-002 |
| US-011 | Story | Add a book to a shelf | 3 | backend-agent | US-007 |
| US-006 | Story | View my personal library of shelves | 3 | frontend-agent | US-002 |
| US-010 | Story | Blocked from exceeding shelf capacity | 3 | backend-agent | US-011 |
| US-008 | Story | Rename a shelf | 3 | backend-agent | US-007 |
| US-009 | Story | Delete a shelf and its books | 3 | backend-agent | US-007 |

## Sprint 3: Sprint 3

EPIC-003 Book Management

Capacity: 30 points · Committed: 7

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-012 | Story | View a shelf's books newest-first | 3 | frontend-agent | US-011 |
| US-013 | Story | Mark a book read or not-read | 2 | backend-agent | US-011 |
| US-014 | Story | Delete a book | 2 | backend-agent | US-011 |

## Sprint 4: Sprint 4

Non-functional requirements and validation

Capacity: 30 points · Committed: 11

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-015 | Story | Access only my own shelves and books | 5 | security-agent | US-007, US-011 |
| US-017 | Story | Use the app on mobile and desktop browsers | 3 | frontend-agent | US-006, US-012 |
| US-005 | Story | Account recovery is not provided | 1 | qa-agent | — |
| US-016 | Story | No admin, roles, account deletion, or sharing | 1 | qa-agent | — |
| US-018 | Story | Free to use with no payments | 1 | qa-agent | — |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->

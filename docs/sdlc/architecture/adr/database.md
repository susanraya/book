<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-21

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because Approved stack. Enforces per-user unique shelf names, cascade deletion of books with a shelf, and row-ownership isolation directly as constraints.

## Consequences

A relational engine requires schema migrations, which is appropriate given the data is plainly relational.
<!-- sdlc:auto:end adr -->
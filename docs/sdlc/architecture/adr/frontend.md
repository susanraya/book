<!-- sdlc:auto:start adr -->
# ADR-0001: Use React 19 for Frontend

Status: Accepted  
Date: 2026-12-21

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- React 19
- Vue
- Svelte

## Decision Outcome

Chosen option: React 19, because Approved stack. Delivered as a responsive SPA served from its own origin, reading the API base URL from VITE_API_BASE_URL and storing the opaque session token for the Authorization header.

## Consequences

A SPA needs its own build and hosting pipeline, but the app is a handful of interactive screens React handles cleanly and is the most widely maintainable choice.
<!-- sdlc:auto:end adr -->
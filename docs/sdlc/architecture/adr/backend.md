<!-- sdlc:auto:start adr -->
# ADR-0002: Use NestJS 11 for Backend

Status: Accepted  
Date: 2026-12-21

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- NestJS 11
- Express
- Fastify

## Decision Outcome

Chosen option: NestJS 11, because Approved stack. Provides the modular controllers, guards and DTO validation used for auth, ownership isolation and capacity enforcement.

## Consequences

More structure than a bare Express app, which is a benefit for maintainable boundaries at this small scale.
<!-- sdlc:auto:end adr -->
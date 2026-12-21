<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-21

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- GCP
- Azure

## Decision Outcome

Chosen option: AWS, because Approved stack. RDS hosts PostgreSQL, a container runs the API, and the SPA is served from S3/CloudFront in a single region with encryption at rest and in transit.

## Consequences

Single-region keeps cost and ops low; multi-region is unnecessary for a personal app.
<!-- sdlc:auto:end adr -->
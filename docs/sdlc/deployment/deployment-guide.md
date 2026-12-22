# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Web SPA Host | React static site (S3 + CloudFront) | Static assets | CDN edge caching | dev |
| API Service | NestJS container on AWS (ECS Fargate) | Node.js 20 | 1 task for dev, horizontal via task count | dev |
| Database | Amazon RDS for PostgreSQL 16 | PostgreSQL 16 | Single instance (dev), vertical scaling | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p9501e93d748f.dshared.amplifyapp.local

**Backend URL:** https://9501e93d748f.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_9501e93d748f

**Version:** 5f9c6c81ce72

**Commit:** `5f9c6c8`

**Finished:** 2026-12-22
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Web_SPA_Host["Web SPA Host<br/>React static site (S3 + CloudFront)"]
  n_API_Service["API Service<br/>NestJS container on AWS (ECS Fargate)"]
  n_Database["Database<br/>Amazon RDS for PostgreSQL 16"]
  n_Web_SPA_Host -->|"HTTPS"| n_API_Service
  n_API_Service -->|"PostgreSQL/TLS"| n_Database
```
<!-- sdlc:auto:end topology -->

# Technical Research Report — ai-resume-architect

> Created by **RepoForge AI** (Research Agent)

## Problem & Market Opportunity
- **Problem:** Build an AI resume builder and ATS job readiness scoring application.
- **Target Users:** Job seekers, technical recruiters, and hiring managers
- **Market Potential:** High — AI matching and skill-gap scoring accelerate hiring workflows
- **Usefulness Score:** 88/100

## Recommended Technology Stack
- **Backend Runtime:** Node.js ESM (>=20) with native `node:http` REST API (zero external supply-chain bloat)
- **Database Layer:** Atomic schema-validated JSON DB (`backend/db.js` + `backend/schema.json`)
- **Frontend UI:** Responsive dark-mode HTML5/CSS3/ESM application (`frontend/`)
- **Testing:** Native `node:test` + `node:assert/strict` HTTP integration suite

## Implementation Challenges & Mitigations
1. Path traversal & payload validation -> strict `path.resolve` confinement and 1MB request cap.
2. Live preview port isolation -> ephemeral localhost binding with stripped environment secrets.

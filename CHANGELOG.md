# Changelog

## 2026-05-20

### Security Improvements
- Escaped dynamic frontend health record, family member, and recommendation fields before inserting rendered cards into the DOM to reduce stored-XSS risk from API-provided content.
- Added regression tests for frontend HTML escaping behavior.

## 2026-05-16

### Added
- AI orchestration layer with Gemini Flash integration support (`GOOGLE_API_KEY`) and safe fallbacks.
- New `POST /api/health/ai/recommend` endpoint with consent-gated AI usage.
- AI security middleware for explicit consent enforcement and audit metadata.
- Safety controls: emergency-term detection, recommendation validation, and PHI redaction in prompts.

### Security Improvements
- Explicit `x-ai-consent: true` requirement before AI processing.
- Prompt redaction for common direct identifiers (email, phone).
- Structured AI audit metadata attached to recommendation responses.
- Clear fallback behavior when AI service is unavailable or output fails safety validation.

## 2026-05-16 (Incremental hardening #1)

### Changed
- Expanded AI risk detection with additional emergency terms and surfaced flagged terms metadata.
- Added resilient provider-fallback handling when Gemini API requests fail.
- Improved recommendation validation by reporting specific violated unsafe patterns.
- Added SSN-style token redaction and SHA-256-based user hashing helper for audit privacy.
- Updated AI consent middleware to honor `config.ai.requireConsentHeader` and include model metadata in audit records.
- Extended AI recommendation response metadata to include validation and provider error signals.

## 2026-05-16 (Incremental hardening #2)

### Added
- Persistent AI consent model (`AiConsent`) with policy-versioned, revocable consent records.
- Consent middleware now verifies active DB-backed consent before allowing AI processing.
- API integration tests for `/api/health/ai/recommend` covering consent rejection, missing consent records, emergency fallback path, and provider fallback metadata behavior.

### Changed
- AI audit metadata now inherits policy version and consent grant timestamp from consent records when available.

## 2026-05-16 (Incremental hardening #3)

### Added
- New consent management API endpoints:
  - `POST /api/consent/ai/grant`
  - `POST /api/consent/ai/revoke`
  - `GET /api/consent/ai/:userId`
- Added dedicated API tests for consent lifecycle endpoints.

### Changed
- Added stricter route-level limiter for `POST /api/health/ai/recommend`.
- Fixed shared token header parsing bug in privacy middleware to correctly read `x-sharing-token` as a string value.
- Mounted new consent API router at `/api/consent`.

## 2026-05-16 (Incremental hardening #4)

### Added
- DB-backed health data flow for `/api/health` records and recommendations using Mongoose models.
- New `AiAuditEvent` model and audit persistence on AI recommendation requests.
- Authorization checks on consent endpoints using caller identity headers and admin override behavior.
- Red-team safety test cases for absolute diagnosis language and high-dosage pattern detection.
- README sections: **Known Limitations** and **Deployment Security Checklist**.

### Changed
- AI safety validation strengthened with additional unsafe phrase and heuristic checks.

## 2026-05-16 (Incremental hardening #5)

### Added
- JWT auth middleware for protected consent and AI recommendation operations.
- Request validation middleware for AI recommendation and consent grant/revoke payloads.
- Production startup secret enforcement in `index.js` for required environment variables.

### Changed
- Consent endpoint authz now derives actor identity from JWT claims instead of caller-controlled headers.
- AI recommendation endpoint now requires bearer auth before consent and safety processing.
- Test suites updated to cover JWT-based authorization flows.

## 2026-05-16 (Incremental hardening #6)

### Added
- DB utility scripts: `db:check`, `db:seed`, and `db:reset`.
- New shared auth middleware for bearer JWT verification and role-gating support.
- New request validation middleware for AI recommendation and consent payloads.

### Changed
- Migrated `/api/auth` register/login to DB-backed `User` model flows.
- Updated consent and AI recommendation endpoints to require JWT auth.
- Standardized JWT secret resolution to prefer `JWT_SECRET` env var.
- Updated README with alpha-readiness implementation notes and script/env guidance.

## 2026-05-16 (Incremental hardening #7)

### Added
- Authorization and tenant-boundary checks across non-AI `/api/health` routes.
- Admin-only AI audit summary endpoint (`GET /api/health/ai/audit/summary`).
- New health-route authz test suite covering unauthenticated access, cross-user denial, and allowed same-user access.

### Changed
- Added login endpoint rate limiter for brute-force resistance.
- Updated README API section to reflect JWT requirements, consent endpoints, and telemetry endpoint.

## 2026-05-16 (Incremental hardening #8 - bug audit fixes)

### Fixed
- Fixed auth registration persistence bug by ensuring a valid `familyId` is always assigned when omitted.
- Restored and secured `GET /api/auth/me` using JWT auth and DB-backed user lookup.
- Fixed `User` model `updatedAt` timestamp hook to call `Date.now()` correctly.

### Added
- Added regression tests for auth registration without familyId and `/api/auth/me` profile retrieval.

## 2026-05-16 (Incremental hardening #9 - evidence grounding)

### Added
- Curated approved guidance dataset (`src/data/approvedGuidance.json`) with WHO/CDC source links.
- Retrieval utility (`src/utils/guidanceRetriever.js`) for topic/role/locale-aware snippet selection.
- Citation metadata in AI recommendation responses.
- Test coverage for guidance retrieval (`test/guidanceRetriever.test.js`).

### Changed
- AI orchestrator now performs lightweight retrieval-augmented prompt grounding before calling Gemini.

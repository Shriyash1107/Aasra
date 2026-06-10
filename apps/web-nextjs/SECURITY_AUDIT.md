# SECURITY_AUDIT.md

## Scope
- Frontend + Next.js components present in this repository snapshot.
- Limited backend inspection (NestJS) because endpoint contracts and rate-limiting/authorization logic are not included in the provided code context.
- No production behavior changes were implemented as part of this audit.

## Authentication / Authorization
### Risks found
- **Route protection not verifiable from provided snapshot**: Next.js pages/components shown are `"use client"` screens and do not contain explicit role guards.
- **JWT validation / token expiration / refresh handling not visible**: There is no frontend-only evidence of refresh token flow, token expiry handling, or JWT verification behavior.

### Fixes applied
- None.

### Remaining recommendations
- Implement/confirm **server-side guards** for:
  - Passenger routes (ride passenger access)
  - Driver routes (driver active ride + driver lifecycle actions)
  - Admin routes (admin safety operations)
- Ensure JWT validation includes:
  - Signature verification
  - Expiration/nbf validation
  - Audience/issuer validation (if applicable)
- Add refresh token rotation and reuse detection (server-side).
- Ensure every SOS and ride action checks **authorization vs ride_id ownership/association**.

## Input Validation / Request Sanitization
### Risks found
- Frontend calls use `apiFetch` but **request schema validation is not shown**.

### Fixes applied
- None.

### Remaining recommendations
- Add NestJS DTO validation for all endpoints:
  - `class-validator` + `class-transformer`
  - Validate route params (`ride_id`, `alert_id`)
  - Validate body payload shapes
- Sanitize and enforce max lengths for user-provided strings.

## API Security
### Risks found
- **Rate limiting / throttling / security headers** are not verifiable from the snapshot.
- CORS configuration not visible.

### Fixes applied
- None.

### Remaining recommendations
- Add rate limiting to:
  - Auth endpoints
  - SOS triggers
  - Ride lifecycle actions
  - Notifications endpoints
- Add standard security headers:
  - `Content-Security-Policy`
  - `X-Frame-Options`
  - `X-Content-Type-Options`
  - `Referrer-Policy`
  - `Permissions-Policy`
- Review CORS policy to be least-privilege.

## File Upload Security
### Risks found
- Driver verification / document upload handling is not visible in provided code context.

### Fixes applied
- None.

### Remaining recommendations
- Enforce:
  - MIME type allow-list
  - File size limits
  - Virus scanning (if available)
  - Storage path randomization
  - Signed URLs for upload/download
- Validate upload ownership on the server.

## SOS Security
### Risks found
- Frontend SOS triggering is present in UI flows, but backend authorization checks are not visible.

### Fixes applied
- None.

### Remaining recommendations
- Prevent abuse/spam:
  - Add per-user/per-ride cooldowns
  - Add idempotency keys for incident creation
- Ensure SOS actions:
  - Validate `ride_id` belongs to requester
  - Validate incident is not already resolved/closed

## Payments Security
### Risks found
- Payment verification/webhooks are not shown.

### Fixes applied
- None.

### Remaining recommendations
- For webhooks:
  - Verify signature
  - Verify event type + payload
  - Idempotent handling of webhook events
- For client payment verification:
  - Validate amount/currency match server-side expectations

## Notifications Security
### Risks found
- Device token ownership validation not visible.

### Fixes applied
- None.

### Remaining recommendations
- Verify device tokens are owned by the authenticated user/tenant.
- For emergency notifications:
  - Ensure recipient lists are derived server-side.

## Google Maps Security
### Risks found
- API key exposure must be restricted by Google Console referrer restrictions.
- Frontend uses `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (intended for browser).

### Fixes applied
- None.

### Remaining recommendations
- Restrict Maps API key by:
  - HTTP referrers
  - APIs enabled/disabled by least privilege
- Monitor for quota anomalies.

## Trusted Circle Security
### Risks found
- Tracking token security and expiration not visible.

### Fixes applied
- None.

### Remaining recommendations
- Use short-lived signed tokens
- Rotate tokens and bind them to ride_id + recipient id
- Enforce expiration server-side

## Logging / Audit Trail
### Risks found
- Logging of security events and audit trail hooks not visible.

### Fixes applied
- None.

### Remaining recommendations
- Add audit logs for:
  - Auth failures
  - Authorization denials
  - SOS triggers
  - Admin incident status changes
- Ensure logs do not include secrets (tokens, passwords).

## Summary
- **No security-hardening production code changes were applied** because required backend/contextual contracts and configuration files were not available in the provided snapshot.
- This audit captures the **most important remaining server-side recommendations** to implement for JWT/role protection, input validation, and SOS abuse prevention.


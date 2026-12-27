# Planned REST contracts

All browser routes below use `http://localhost:8540/api/v1`. Identity, profile, listing, search and image routes are implemented. Enquiry, visit and inbox routes are implemented and awaiting live verification. Use JSON except for image bytes and multipart uploads. Require `Authorization: Bearer <access-token>` except on public routes. ADMIN is an explicit permission, never a substitute for listing ownership or participation.

## Conventions

- Use positive integer IDs, camelCase fields, ISO 8601 timestamps with offset and UTC responses. Use decimal strings for INR. Reject unknown or server-owned input fields, including customer and agent IDs. Use Jakarta Bean Validation, `@Valid` and service checks.
- Lists return `Page<T> = {items: T[], page, size, totalElements, totalPages}`. Defaults are `page=0` and `size=20`, with nonnegative page, size 1–100 and deterministic ordering by newest creation then ID. Allow only documented sort keys.
- Return 200 for reads and updates, 201 with resource location for creation where addressable, and 204 for deletion. DTOs below list fields. A question mark means optional. Include `version` in mutable listing responses and require its value via `If-Match` on existing listing and image mutations. Check other transitions atomically against current state.
- Enforce role and resource scope in the receiving service. The client cannot select an owner. Hide another user's private resource behind 404. Distinguish lack of role permission with 403.

## Identity and profiles

| Method and path | Access | Input | Success |
| --- | --- | --- | --- |
| `POST /auth/register` | Public | `{name,phone,email,password,role}` | 201 Account or 202 pending |
| `POST /auth/login` | Public | `{email,password}` | `{accessToken,tokenType,expiresIn,account}` |
| `GET /profiles/me` | CUSTOMER, AGENT | None | Profile |
| `PUT /profiles/me` | CUSTOMER, AGENT | `{displayName,phone,city?,version?}` | 200 Profile |
| `GET /admin/profiles/{id}` | ADMIN | None | Profile |
| `GET /admin/accounts` | ADMIN | `role?,enabled?` | `Page<Account>` |
| `PATCH /admin/accounts/{id}` | ADMIN | `{enabled}` | Account |
| `GET /admin/accounts/stats` | ADMIN | None | `{customers,agents,disabled}` |

Account returns `{id,email,role,enabled,createdAt}`. Profile returns `{accountId,displayName,phone,city?,updatedAt,version}`. Normalize and validate email, cap at 254 characters and reject duplicates. Proposed password rule is at least 12 characters and at most 72 UTF-8 bytes for BCrypt. Allow only CUSTOMER or AGENT registration. Manage only non-admin accounts through this endpoint. Return a generic 401 for incorrect credentials or disabled accounts. Never return password hashes.

Phase 2 adds `profileStatus` (READY, PENDING or NONE) to Account and `version` to Profile. Phone is required on both writes, with 10–15 digits and optional leading +. Supply the current version to detect stale edits. Login retries pending profiles and returns 503 until provisioning succeeds.

Internal calls use `X-Estate-Service` with separate caller secrets. Auth issues idempotent `PUT /internal/v1/profiles/{id}` with displayName and phone. User calls `GET /internal/v1/accounts/{id}` for a boolean access decision on self-service operations.

## Catalog, moderation and deals

| Method and path | Access | Input | Success |
| --- | --- | --- | --- |
| `GET /search/properties` | Public | Filters and paging below | `Page<ListingSummary>` |
| `GET /properties/{id}` | Public if AVAILABLE, otherwise owner or ADMIN | None | Listing |
| `GET /properties/mine` | AGENT | `status?` | `Page<Listing>` scoped to owner |
| `POST /properties` | AGENT | ListingInput | 201 Listing |
| `PUT /properties/{id}` | Owning AGENT | ListingInput | Listing pending review |
| `DELETE /properties/{id}` | Owning AGENT | None | 204, logical withdrawal |
| `PATCH /properties/{id}/deal` | Owning AGENT | `{status}` | Listing |
| `GET /admin/properties` | ADMIN | `status?` | `Page<Listing>` |
| `PATCH /admin/properties/{id}/moderation` | ADMIN | `{decision,reason?}` | Listing |
| `GET /admin/properties/stats` | ADMIN | None | `{total,byStatus}` |

**ListingInput** requires `title, description, propertyType, purpose, price, areaSqFt, city, locality, address` and residential `bhk`. Enforce [column bounds](DATABASE_DESIGN.md), trimmed nonblank text, positive price and area with up to two decimals. APARTMENT, VILLA and INDEPENDENT_HOUSE require a positive integer BHK. Omit BHK for PLOT and COMMERCIAL. Use RENT for monthly INR and SALE for total INR.

**Listing** extends the input with `id, agentId, images[], status, createdAt, updatedAt, version, dealCompletedAt?`. Return `moderationReason` only to owner or ADMIN. **ListingSummary** returns `id, title, propertyType, purpose, price, bhk?, areaSqFt, city, locality, coverImageUrl?`.

**Search** accepts optional `keyword, city, locality, propertyType, purpose, bhk, minPrice, maxPrice, minArea, maxArea` and paging. Keyword matches title or description. Area bounds are inclusive, nonnegative square feet with minArea no greater than maxArea. Compare trimmed city and locality case-insensitively. Require nonnegative bounds and `minPrice <= maxPrice`. Allow `sort=price,asc`, `price,desc` or `createdAt,desc` with ID tie-break. Never let a client override the AVAILABLE filter.

```http
GET /api/v1/search/properties?city=Vijayawada&propertyType=APARTMENT&bhk=2 HTTP/1.1
Host: localhost:8540
```

**Valid listing changes** are limited to the following. Reject any other transition.

- Creation starts PENDING_APPROVAL. Editing content or images on PENDING_APPROVAL, AVAILABLE or REJECTED returns it to PENDING_APPROVAL. Clear obsolete review reasons.
- ADMIN may APPROVE a pending listing to AVAILABLE or REJECT it to REJECTED. ADMIN may REMOVE an AVAILABLE listing to INACTIVE. Require a nonblank reason of up to 500 characters for rejection or removal.
- The owner may withdraw a pending, available or rejected listing to INACTIVE. Only AVAILABLE can become RENTED for RENT or SOLD for SALE. Record completion time. INACTIVE, RENTED and SOLD are terminal in this design.

## Images

| Method and path | Access | Input | Success |
| --- | --- | --- | --- |
| `POST /properties/{id}/images` | Owning AGENT | Multipart with repeated `files` parts | 201 array of Image |
| `GET /properties/{id}/images/{imageId}` | Same as listing read | None | Verified image bytes |
| `DELETE /properties/{id}/images/{imageId}` | Owning AGENT | None | 204 |

Image returns `{id,url,contentType,sizeBytes,position}` with a Gateway-relative URL. Validate the entire batch before saving. Accept JPEG, PNG or WebP only, up to 5 MB (5,242,880 bytes) per image and five images per property. Limit aggregate request size and decoded pixel count. Inspect signature and decode actual content with a verified WebP-capable reader. Reject type mismatches, malformed bytes and unsafe names. Never rely on a client MIME type.

Generate opaque filenames under a configured, non-public directory. Resolve canonical paths under that root and reject traversal, symlink escapes and mismatched listing/image pairs. Serve via ID after checking current visibility, with verified content type and `nosniff`. Return no storage path. Re-fetch the listing version after mutations. See [OWASP upload controls](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

## Enquiries, visits and inbox

| Method and path | Access | Input | Success |
| --- | --- | --- | --- |
| `POST /enquiries` | CUSTOMER | `{propertyId,message}` | 201 Enquiry |
| `GET /enquiries` | Participant | `status?` | `Page<Enquiry>` |
| `GET /enquiries/{id}` | Participant | None | Enquiry |
| `PATCH /enquiries/{id}/response` | Assigned AGENT | `{response}` | Enquiry |
| `PATCH /enquiries/{id}/close` | Participating CUSTOMER | None | Enquiry |
| `POST /visits` | CUSTOMER | `{propertyId,startsAt,notes?}` | 201 Visit |
| `GET /visits` | Participant | `status?` | `Page<Visit>` |
| `GET /visits/{id}` | Participant | None | Visit |
| `PATCH /visits/{id}/status` | Participant by transition | `{status,response?}` | Visit |
| `GET /notifications` | CUSTOMER, AGENT | `unread?` | `Page<Notification>` for recipient |
| `GET /notifications/unread-count` | CUSTOMER, AGENT | None | `{count}` |
| `PATCH /notifications/{id}/read` | Recipient | None | Notification, idempotent |

A participant is the requesting customer or listing agent. Filter lists by the verified subject. On creation require an AVAILABLE property. Derive `customerId` from the JWT and `agentId` from PropertyService. Enquiry and Visit include `id, propertyId, customerId, agentId, status, createdAt, updatedAt`.

- **Enquiry** adds `message, response?, respondedAt?`. Text must be 1–1000 nonblank characters. Agent response moves OPEN to RESPONDED. The customer may close OPEN or RESPONDED. CLOSED is terminal.
- **Visit** adds `startsAt, notes?, response?`. Notes and agent responses allow up to 1000 characters each. Customer cancellation cannot supply a response. Accept only future, offset-qualified [30-minute slots](DATABASE_DESIGN.md). The assigned agent may move REQUESTED to CONFIRMED or REJECTED. Revalidate listing, time and agent availability at confirmation. The customer may cancel a future REQUESTED or CONFIRMED visit to CANCELLED. Only the agent can mark CONFIRMED as COMPLETED after the slot ends. All other changes fail.
- **Notification** returns `{id,eventType,entityId,title,message,occurredAt,createdAt,readAt?}`. Marking as read preserves the original read time on retries.

## Internal contracts and errors

PropertyService exposes `GET /internal/v1/properties/search` to SearchService and `GET /internal/v1/properties/{id}/availability` to EnquiryService and VisitService returning `{id,agentId,status}`. These callers and NotificationService also use Auth's account check. Verify a distinct X-Estate-Service credential per caller. Keep all internal paths off Gateway.

Use central exception handlers and the same safe JSON format for Gateway and security failures. Example response to an agent slot conflict follows.

```json
{
  "status": 409,
  "code": "VISIT_SLOT_CONFLICT",
  "message": "This agent already has a confirmed visit in that slot.",
  "path": "/api/v1/visits/42/status",
  "traceId": "example-request-id",
  "fieldErrors": []
}
```

Use 400 for invalid input with `fieldErrors: [{field,message}]`, 401 for missing or invalid authentication, 403 for a denied role, 404 for missing or hidden data, 409 for duplicates, conflicts, count limits or invalid transitions, 412 for a stale listing version, 413 for size, 415 for unsupported media, 428 for missing `If-Match`, 503 for unavailable dependencies and a sanitized 500 for unexpected errors. Never include stack traces or secrets. A failed lookup must not become a successful empty page.

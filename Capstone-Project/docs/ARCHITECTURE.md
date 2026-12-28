# ESTATE architecture

See [Phase 4](PHASE_4.md) for current backend configuration, implementation and outstanding live checks.

Planned topology for one development machine. See the [port map](../README.md) for exact service names and the [database design](DATABASE_DESIGN.md) for ownership. Solid arrows carry requests, events or writes. Dotted arrows show discovery.

```mermaid
flowchart TB
    UI["React application"] --> GW["Spring Cloud Gateway"]
    GW -.-> REG["Eureka Server"]
    subgraph Services["Spring Boot services"]
        AUTH["AuthService"]
        USER["UserService"]
        SEARCH["SearchService"]
        PROP["PropertyService"]
        ENQ["EnquiryService"]
        VISIT["VisitService"]
        NOTE["NotificationService"]
    end
    GW --> AUTH
    GW --> USER
    GW --> SEARCH
    GW --> PROP
    GW --> ENQ
    GW --> VISIT
    GW --> NOTE
    Services -.-> REG
    SEARCH -->|OpenFeign| PROP
    ENQ -->|Verify listing| PROP
    VISIT -->|Verify listing| PROP
    PROP --> FILES["Private image directory"]
    PROP --> K["Apache Kafka"]
    ENQ --> K
    VISIT --> K
    K --> NOTE
    subgraph DB["One MySQL server"]
        ADB[("auth")]
        UDB[("user")]
        PDB[("property")]
        EDB[("enquiry")]
        VDB[("visit")]
        NDB[("notification")]
    end
    AUTH -->|Provision profile| USER
    USER -->|Check account| AUTH
    AUTH --> ADB
    USER --> UDB
    PROP --> PDB
    ENQ --> EDB
    VISIT --> VDB
    NOTE --> NDB
```

## Requests and ownership

1. **Identity.** AuthService registers accounts and authenticates passwords. AuthService calls UserService via Feign to provision a profile at registration. Login retries pending provisioning. UserService checks account access through AuthService before self-service reads and writes. The admin dashboard reads user counts from AuthService and listing counts from PropertyService through the Gateway.
2. **Listings.** PropertyService alone changes listings, files, moderation and sale or rental status. Only admin approval makes a listing AVAILABLE. Public details, images and search share this visibility rule. Any material listing or image edit requires another review.
3. **Discovery.** Register the seven services and Gateway with Eureka. Configure explicit Gateway routes to `lb://` service IDs, matching the directory names. Use a separate WebFlux Gateway and MVC business services. Keep automatic exposure of discovered services off.
4. **Search.** SearchService validates filters and calls PropertyService by discovery name `property-service` using [OpenFeign and Spring Cloud LoadBalancer](https://docs.spring.io/spring-cloud-openfeign/reference/spring-cloud-openfeign.html). PropertyService filters, sorts and paginates at the database. Search keeps no copy.
5. **Interactions.** EnquiryService and VisitService fetch the authoritative listing before accepting a request. VisitService rechecks availability and agent before confirmation. Store the customer from the token and the immutable agent from the property. Validate participation on every read and write. A remote check is a point-in-time observation, so a later listing change must be handled at confirmation.
6. **Notifications.** Property, Enquiry and Visit commit changes and outgoing events locally. NotificationService consumes [Kafka events](KAFKA_EVENTS.md), records each once by event ID and serves the recipient's inbox. The browser fetches updates over REST.

## Security boundaries

- Bind development services and discovery to loopback. Allow only configured frontend origins at the Gateway, initially `http://localhost:5173`. Handle preflight there. Strip client identity and internal credential headers. Only public registration, login and published catalog reads are anonymous.
- Use Spring Security [BCrypt](https://docs.spring.io/spring-security/reference/features/authentication/password-storage.html) with a measured work factor. Provision the first ADMIN through a one-time operator action using environment inputs. No default admin credentials or public role promotion.
- AuthService alone holds the external signing key. Use Spring Security JOSE with a fixed RS256 algorithm and a trusted verification key at the Gateway and each resource service. Require a valid signature, expected issuer and audience, expiry and a valid account subject and role. Reject wrong or missing claims. See [JWT validation](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/jwt.html).
- Proposed access token lifetime is 10 minutes. React Context holds the token in memory and Axios attaches it only to the configured Gateway. Clear it on logout or 401. Reload requires login. Disabling an account blocks new logins immediately. Issued tokens can last until expiry.
- Keep `/internal/**` off Gateway routes. Authenticate each caller with a separate environment-supplied service credential checked against an endpoint allowlist. Never use a user token alone for internal access. Keep Eureka and Swagger local and protected. Use TLS outside loopback.
- See the [environment template](../.env.example) for placeholders. Supply each process only its own configuration. Use private runtime configuration and fail closed on missing security settings. Only public configuration may reach Vite.
- Log correlation ID, route, status, latency and sanitized failure category. Omit credentials, headers, tokens, payloads, sensitive paths and personal data.

## Failure behavior

Use a Resilience4j circuit breaker per caller and remote operation. Start with 1 s connect and 2 s read timeouts, a 10-call window, at least 5 calls and a 50% failure threshold. Count connection errors, timeouts and upstream 5xx. Exclude business 4xx. Open for 15 s, then allow two half-open probes. Disable automatic request retries.

Return `503 PROPERTY_SERVICE_UNAVAILABLE` for a failed property dependency or open circuit. Do not save an unverified visit or enquiry. Only a successful lookup with zero matches yields `200` and an empty page. The UI should offer retry. Kafka outages leave committed changes intact and notifications pending under the [delivery policy](KAFKA_EVENTS.md).

## Browser application

The [Vite client](../frontend/README.md) runs on localhost:5173. Google Stitch and Figma were intentionally skipped. React Router gates portal routes by the in-memory account role. The Gateway and downstream services retain authorization authority. A shared Axios instance targets the configured Gateway, attaches the in-memory bearer token and clears it after expiry, logout or authenticated 401. Reloading requires sign-in. Image requests accept only listing image paths, use authenticated blobs and revoke object URLs on cleanup.

Search filters live in the URL. Portal lists use server paging. Overview cards read account and listing statistics or filtered totals. Upcoming visits show up to four future slots from the newest 100 confirmed records. The inbox and unread badge poll every 30 seconds. Other lists refresh on local writes, navigation or explicit reload. Profile updates include version and listing changes use If-Match. All appointments use India time with a +05:30 offset.

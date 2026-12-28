# ESTATE frontend

The React application is in Capstone-Project/frontend. Google Stitch and Figma were intentionally skipped. The marketplace and portals were designed directly in JSX and CSS.

## Local startup

Use Node 24 and npm 11. From Capstone-Project/frontend run:

```powershell
npm ci
npm run dev
```

Open http://localhost:5173. Follow the [backend runbook](../docs/PHASE_4.md) for live data. The default Gateway is http://localhost:8540/api/v1. Override VITE_API_BASE_URL in an ignored .env.local only with a trusted Gateway URL including /api/v1. Use the allowed localhost origin. Never put secrets in Vite variables. Without Gateway services, requests show an error with retry. There is no demo login or bundled listing data.

## Routes

| Route | Purpose |
| --- | --- |
| / | Buy or rent, city and type, newest available homes, agent registration |
| /search | URL filters, price and area ranges, sorting and paging |
| /properties/:id | Authenticated image blobs, description, enquiry and IST scheduling |
| /login, /register | Login for all roles and public signup for customers and agents |
| /portal | Overview for the signed-in role |
| /portal/profile, /portal/enquiries, /portal/visits, /portal/notifications | Customer and agent workflows |
| /portal/listings, /portal/listings/new, /portal/listings/:id | Agent listings, creation, editing, photo management and resubmission |
| /portal/accounts, /portal/moderation | Admin account profiles, access controls and listing review |

For the Vijayawada walkthrough, use separate browser tabs for each role. Sign in again after a full reload. Save the listing before uploading photos. Each change returns it to moderation. Refresh an already open queue before approving. A customer can close an enquiry or cancel a future visit. Only the assigned agent can complete a confirmed visit after its full 30 minutes. Read [API contracts](../docs/API_CONTRACTS.md) for transition details.

## Verification and deployment

Run npm run lint, npm test, npm run build, npm audit and npm run browser. Browser tests launch installed Google Chrome via Playwright. Set CAPTURE=1 in the test process to regenerate the [screenshots](../screenshots/README.md). Tests intercept Gateway calls only in test code. Production output is dist/. Configure a history fallback to index.html for client routes. Review [asset credits](ASSETS.md).

# ESTATE frontend

Phase 5 covers Google Stitch designs. Phase 6 covers implementation in React with Vite, JavaScript/JSX, Tailwind, Router, Axios, Lucide and authentication Context.

| View | Main actions |
| --- | --- |
| Public | Search, filters, details, login and registration |
| Customer | Profile, enquiries, visit requests and inbox |
| Agent | Profile, listings, photos, replies, scheduling, deals and inbox |
| Admin | Account access, review queue, moderation and statistics |

Use the [Gateway contracts](../docs/API_CONTRACTS.md) for every browser request. Load restricted images through the authenticated client and release object URLs when no longer needed. Verify loading, empty, error and access-denied states on desktop and mobile. No UI has been generated.

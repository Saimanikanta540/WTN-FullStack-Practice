# EduManage (Day 23) — Test Report

Executed on **2026-12-28** against the live Day-23 stack (`http://localhost:5173` → `http://localhost:18080/api` → Eureka `8761` → Student `8081` / Course `8082` / Marks `8083` → MySQL `3306` + Kafka `9092`).

## 1. Maven Build & Tests (`mvnw clean test package`)

| Microservice | Tests | Failures | Errors | Skipped | Status |
|---|---:|---:|---:|---:|---|
| `discovery-server` | 1 | 0 | 0 | 0 | BUILD SUCCESS |
| `api-gateway` | 4 | 0 | 0 | 0 | BUILD SUCCESS |
| `student-service` | 12 | 0 | 0 | 0 | BUILD SUCCESS |
| `course-service` | 4 | 0 | 0 | 0 | BUILD SUCCESS |
| `marks-service` | 10 | 0 | 0 | 0 | BUILD SUCCESS |
| **Total** | **31** | **0** | **0** | **0** | **PASS** |

## 2. Postman Collection v2.1 / Newman

- **Collection:** `postman/Day-23-React-Mini-Project.postman_collection.json` (`WTN Day 23 | React Student Management Mini Project`)
- **Gateway (`baseUrl`):** `http://localhost:18080/api` (port `8080` occupied by unrelated Java process)
- **Result:** **20/20 requests**, **35/35 assertions passed**, **0 failed**, duration `7.1s`, avg `266ms` (`min: 21ms`, `max: 2.5s`)
- **Reports:** `postman/results/newman-summary.txt`, `postman/results/newman-report.json`
- **Workspace / UI screenshot note:** No Postman MCP/workspace plugin is connected in this environment; cloud workspace synchronization and native Postman desktop UI screenshots are unavailable.

## 3. Frontend Build & Lint

- `npm install --no-audit --no-fund`: `139` packages installed (`eslint@9.39.5` deprecation notice printed; `0` errors)
- `npm run lint`: Exit `0` (`0` errors, `0` warnings)
- `npm run build`: Exit `0` (`vite v8.4.6`, 96 modules, `799ms`)

## 4. Live Browser E2E Verification (`23/23 PASS` + Outage/Recovery)

| Test ID | Area | Observed | Status |
|---|---|---|---|
| `HOME-DASH` | Dashboard | `12` students, `0` courses, `0` marks, `3` Connected | PASS |
| `AUTH-GUARD` | Auth | Guest `/students` redirected to `/login` | PASS |
| `AUTH-INVALID` | Auth | Invalid login rejected with error banner | PASS |
| `DIR-LOAD` | Directory | Loaded `12` real MySQL students | PASS |
| `LOADING-UI` | UIStates | Skeleton visible under throttled network | PASS |
| `VAL-REQ` | Validation | Required field errors shown | PASS |
| `CRUD-CREATE` | CRUD | Created ID `43` in MySQL & redirected to profile | PASS |
| `VAL-DUP` | Validation | Duplicate email returned `409 Conflict` | PASS |
| `CRUD-PERSIST` | Persistence | Profile survived full browser reload | PASS |
| `CRUD-UPDATE` | CRUD | `PUT` updated name & department to `ECE` | PASS |
| `SEARCH-NAME` | Search | Server-side `/students/name/{q}` returned `1` match | PASS |
| `SEARCH-DEPT` | Search | Server-side `/students/department/ECE` worked | PASS |
| `SEARCH-EMPTY` | Search | Empty search rendered `No Matching Students` | PASS |
| `PROF-404` | Routing | Unknown ID `999999` rendered `404` state | PASS |
| `COURSES` | Integration | Real `0`-course empty state rendered | PASS |
| `MARKS-KAFKA` | Integration | Real `0`-marks state + live `STUDENT_REGISTERED` event | PASS |
| `LAB-TABS` | LearningLab | All 7 concept tabs clean & isolated from MySQL | PASS |
| `RESP-LAP` | Responsive | `1024px`: `overflow=false` | PASS |
| `RESP-TAB` | Responsive | `768px`: `overflow=false` | PASS |
| `RESP-MOB` | Responsive | `390px`: `overflow=false` | PASS |
| `DEL-CANCEL` | CRUD | Cancel retained record intact | PASS |
| `CRUD-DELETE` | CRUD | `DELETE` removed test student | PASS |
| `DEL-404` | CRUD | Subsequent `GET` returned `404` | PASS |
| `OUTAGE` | ErrorHandling | Gateway stopped → honest `Unavailable` | PASS |
| `RECOVERY` | ErrorHandling | Gateway restarted → `Connected` | PASS |

- **Unexpected console errors:** `0` · **Uncaught page exceptions:** `0`

## 5. MySQL Database Preservation

| Metric | Baseline | Final | Status |
|---|---:|---:|---|
| `studentdb.students` | `12` | `12` | Preserved |
| `coursedb.courses` | `0` | `0` | Preserved |
| `marksdb.marks` | `0` | `0` | Preserved |
| `invalid_marks` | `0` | `0` | Clean |
| `duplicate_emails` | `0` | `0` | Clean |

## 6. Known Limitations & Notes

- **Port `8080` occupied locally:** API Gateway ran on override port `18080` via `--server.port=18080` and `frontend/.env.local`.
- **Simulated frontend auth:** Guards UI routes only; backend REST APIs remain unauthenticated.
- **Kafka delivery:** In-memory event history resets on `marks-service` restart; commits during broker downtime are not auto-replayed.
- **Capture types:** UI, Eureka, Swagger, outage/recovery, and responsive PNGs are live headless Chrome captures. CLI, MySQL, Newman, Maven, and console PNGs are genuine verbatim stdout captures rendered in headless Chrome (clearly distinguished from native Postman UI captures).

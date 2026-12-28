# Day-22 Full-Stack Test Report

Executed on **2026-12-28** against the live Day-22 stack (`http://localhost:5173` → `http://localhost:18080/api` → Eureka `8761` → Student `8081` / Course `8082` / Marks `8083` → MySQL `3306` + Kafka `9092`).

## 1. Maven Unit & Integration Tests (`mvnw clean test package`)

| Microservice | Tests | Failures | Errors | Skipped | Result |
|---|---:|---:|---:|---:|---|
| `discovery-server` | 1 | 0 | 0 | 0 | BUILD SUCCESS |
| `api-gateway` | 4 | 0 | 0 | 0 | BUILD SUCCESS |
| `student-service` | 12 | 0 | 0 | 0 | BUILD SUCCESS |
| `course-service` | 4 | 0 | 0 | 0 | BUILD SUCCESS |
| `marks-service` | 10 | 0 | 0 | 0 | BUILD SUCCESS |
| **Total** | **31** | **0** | **0** | **0** | **PASS** |

## 2. Postman Collection v2.1 / Newman Execution

- **Collection:** `postman/Day-22-Backend-Integration.postman_collection.json`
- **Target (`baseUrl`):** `http://localhost:18080/api` (port `8080` occupied by unrelated Java process)
- **Result:** **20/20 requests**, **35/35 assertions passed**, **0 failed**, duration `6.9s`, avg `252ms` (`min: 20ms`, `max: 2.5s`)
- **Saved reports:** `postman/results/newman-summary.txt`, `postman/results/newman-report.json`
- **Workspace / native UI note:** No Postman MCP/workspace plugin is connected in this environment, so cloud workspace synchronization was not performed and native Postman desktop UI per-request screenshots could not be captured.

## 3. Frontend Build & Lint

- `npm install --no-audit --no-fund`: `139` packages installed (`eslint@9.39.5` deprecation notice printed; `0` errors)
- `npm run lint`: Exit `0` (`0` errors, `0` warnings)
- `npm run build`: Exit `0` (`vite v8.4.6`, 84 modules, `663ms`)

## 4. Live Full-Stack Browser E2E Verification (`23/23 PASS` + Outage/Recovery)

| Test ID | Area | Expected | Observed | Status |
|---|---|---|---|---|
| `HOME-LIVE` | Dashboard | Connects to live backend, shows 12 baseline students | `true count=12` | PASS |
| `AUTH-GUARD` | ProtectedRoute | Guest `/students` redirects to `/login` | `/login` | PASS |
| `DIR-LOAD` | StudentDirectory | Loads real MySQL students | `12` | PASS |
| `LOADING-UI` | UIStates | Skeleton visible under throttled network | `skeleton visible` | PASS |
| `VAL-REQ` | Validation | Required field errors displayed | `Student name is required.` | PASS |
| `VAL-EMAIL` | Validation | Invalid email error displayed | `Enter a valid email address.` | PASS |
| `CRUD-CREATE` | Registration | `POST` creates student in MySQL | `id=40` | PASS |
| `VAL-DUP` | Validation | Duplicate email returns `409 Conflict` | `Email is already registered` | PASS |
| `DIR-NEW` | StudentDirectory | Created student appears in directory | `40` | PASS |
| `CRUD-PERSIST` | Persistence | Profile survives full page reload | `true/true` | PASS |
| `CRUD-UPDATE` | Update | `PUT` updates name & dept to `ECE` | `Meera Day22 1uzm1 Updated` | PASS |
| `SEARCH-NAME` | Search | Server-side `/students/name/{q}` matches | `1 student(s) found` | PASS |
| `SEARCH-DEPT` | Search | Server-side `/students/department/ECE` | `1 student(s) found` | PASS |
| `SEARCH-EMPTY` | Search | Empty search shows `No Matching Students` | rendered | PASS |
| `PROF-404` | DynamicRouting | Unknown ID `999999` renders `404` | `true` | PASS |
| `COURSES` | Integration | Real `0`-course empty state shown | `true` | PASS |
| `MARKS-KAFKA` | Integration | Real `0`-marks state + Kafka event | `kafkaEvent=true` | PASS |
| `VAL-MARKS-LAB` | Validation | Marks calculator (Learning Lab) rejects `>100` | captured | PASS |
| `RESP-TAB` | Responsive | No overflow at `768px` | `overflow=false` | PASS |
| `RESP-MOB` | Responsive | No overflow at `390px` | `overflow=false` | PASS |
| `DEL-CANCEL` | Delete | Cancel keeps record intact | `true` | PASS |
| `CRUD-DELETE` | Delete | Confirm `DELETE` removes record | `true` | PASS |
| `DEL-VERIFY-404` | Delete | `GET` after delete returns `404` | `404` | PASS |
| `OUTAGE` | ErrorHandling | Gateway stopped → honest `Unavailable` | `Unavailable` | PASS |
| `RECOVERY` | ErrorHandling | Gateway restarted → `Connected` | `Connected` | PASS |

- **Unexpected console errors:** `0`
- **Uncaught page exceptions:** `0`

## 5. MySQL Persistence & Preservation Verification

| Check | Baseline | Final | Status |
|---|---:|---:|---|
| `studentdb.students` | `12` | `12` | Preserved |
| `coursedb.courses` | `0` | `0` | Preserved |
| `marksdb.marks` | `0` | `0` | Preserved |
| `invalid_marks` (`<0` or `>100`) | `0` | `0` | Clean |
| `duplicate_emails` | `0` | `0` | Clean |

Dedicated temporary records (Newman ID `39`, browser E2E ID `40`, DB report verification ID) were created, updated, verified in MySQL, and deleted strictly through the REST API. Auto-increment counters advance normally and were left untouched.

## 6. Known Limitations & Notes

- **Port override:** Port `8080` was occupied by an unrelated Java process, so API Gateway ran on override port `18080` via `--server.port=18080` and `frontend/.env.local`.
- **Model difference:** `student-service` `StudentRequest` has no `marks`, `rollNumber`, or `gender` fields; `16-invalid-marks-validation.png` therefore captures the Learning Lab Marks Calculator validation (`>100`), while Newman verifies the backend `POST /api/marks` `400` constraint directly.
- **Simulated auth:** Frontend `AuthContext` guards UI routes only and does not secure Spring Boot APIs.
- **Report-style captures:** CLI/MySQL/Newman/Maven/Network/Console PNGs are genuine verbatim stdout captures rendered in headless Chrome (not fabricated mockups), while live UI/Eureka/Swagger captures are direct browser screenshots.

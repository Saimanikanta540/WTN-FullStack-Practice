# Exercise 1 — Verified API Test Results (Expected vs. Observed)

Executed on **26 December 2026** via:
- **Live Newman Suite:** **45 requests executed, 0 failed; 76 assertions passed, 0 failed** (`21s`, avg `369ms`, Gateway runtime override `http://localhost:18080`). Reports: [`newman.txt`](../../postman/results/newman.txt), [`newman.xml`](../../postman/results/newman.xml), [`summary.json`](../../postman/results/summary.json).
- **Isolated Maven / `MockMvc` / Mockito Suite:** **28 / 28 tests passed, 0 failed** across all 5 services (`+5` new regression tests vs. Day-12).

## AI-Expected vs. Actual Observed Comparison (All 50 Generated Test Cases)

| Category | Generated | Valid & Applicable | Executed | Passed | Failed | Notes |
|---|---:|---:|---:|---:|---:|---|
| Student Service (`TC-STU-01` – `12`) | 12 | 12 | 12 | 12 | 0 | `TC-STU-11`/`12` verified in `MockMvc`; `TC-STU-01–10` verified **both** live + `MockMvc` |
| Course Service (`TC-CRS-01` – `10`) | 10 | 10 | 10 | 10 | 0 | `TC-CRS-07`/`10` verified in `MockMvc`; `TC-CRS-01–06,08,09` verified **both** live + `MockMvc` |
| Marks Service (`TC-MRK-01` – `15`) | 15 | 15 | 15 | 15 | 0 | Includes live boundaries `0` & `100` (`TC-MRK-13/14`) and OpenFeign `/details` (`TC-MRK-08`) |
| Integration (`TC-INT-01` – `07`) | 7 | 7 | 7 | 7 | 0 | `TC-INT-04` (fallback on Course down) verified in `MockMvc` + Day-11 live outage; others verified live in Day-13 |
| Negative & Framework (`TC-NEG-01` – `06`) | 6 | 6 | 6 | 6 | 0 | `TC-NEG-02` (`405`), `TC-NEG-03` (`415`), `TC-NEG-05` (`404`) **initially returned `500` in Day-12**; fixed via `CR-01` and passed! `TC-NEG-06` (`503`) verified via `MockMvc` |
| **Total** | **50** | **50** | **50** | **50** | **0** | **100% pass rate after `CR-01` fix** |

## Notable Difference Between AI Spec and Day-12 Baseline
- **3 framework test cases (`TC-NEG-02`, `TC-NEG-03`, `TC-NEG-05`)** predicted REST-standard `405`/`415`/`404`, which **disagreed** with the copied Day-12 `GlobalExceptionHandler` (which caught `Exception.class` and returned `500`). Fixing `CR-01` aligned the implementation with REST expectations, and both `MockMvc` and live Newman confirmed `405`/`415`/`404`.
- **1 extra live request** in Folder 10 (`Delete temp marks (0)` and `Delete temp marks (100)` split cleanup across 2 extra DELETEs, plus a Gateway health check) brings the Postman collection to **45 requests**.

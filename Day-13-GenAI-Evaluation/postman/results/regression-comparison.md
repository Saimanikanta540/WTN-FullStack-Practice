# Day-12 vs. Day-13 Regression Comparison

| Metric | Day-12 Baseline | Day-13 GenAI Evaluation | Delta |
|---|---:|---:|---:|
| Maven — `discovery-server` | 1 | **1** | 0 |
| Maven — `api-gateway` | 3 | **3** | 0 |
| Maven — `student-service` | 8 | **10** | **+2** (`405`/`415`/`404`, `DELETE 404`/type mismatch/malformed JSON) |
| Maven — `course-service` | 3 | **4** | **+1** (`405`/`415`/`400`/`404`) |
| Maven — `marks-service` | 8 | **10** | **+2** (`0`/`100`/`-1`/`100.01`/`studentId=0`, `405`/`415`/`400`/`404` + uniform event 404) |
| **Total Maven Tests Passed** | **23 / 23** | **28 / 28** | **+5 tests (0 failures, 0 skipped)** |
| Postman Collection Requests | 29 | **45** | **+16** |
| Postman Assertions Passed | 40 / 40 | **76 / 76** | **+36** |
| Kafka Producer/Consumer Regression | 4 ACK / 4 consumed (+1 expected outage fail) | **1 ACK / 1 consumed (`studentId=30`, P0/O2, lag `0`)** | PASS |
| Resilience4J Regression | `CLOSED` (plus full 5-phase lifecycle in Day-11) | **`CLOSED` (`bufferedCalls=1`, `failedCalls=0`)** | PASS |
| DB Preservation (`students`/`courses`/`marks`) | `12 / 0 / 0` | **`12 / 0 / 0`** | Unchanged |

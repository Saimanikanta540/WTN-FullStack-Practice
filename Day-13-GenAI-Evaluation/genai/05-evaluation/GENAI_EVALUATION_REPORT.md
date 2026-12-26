# GenAI Evaluation Report — Day 13

**AI Assistant Used:** Antigravity / Codex-style in-session AI assistant (no external LLM API integrated into the application).  
**Evaluation Basis:** All metrics below come strictly from **real code inspection, MySQL execution, Maven Surefire runs, and live Newman runs** — zero fabricated numbers.

## Quantitative Evaluation Metrics

| Metric | Value | Notes |
|---|---:|---|
| Generated API test cases | **50** | Strictly derived from actual Day-12/13 controllers & DTOs |
| Valid & applicable API test cases | **50** (`100%`) | 4 non-applicable legacy/absent cases excluded *before* finalizing spec |
| Executed API test cases | **50** | Live Newman (45 collection requests) + `MockMvc`/Mockito (`28` tests) |
| API test case pass rate (post `CR-01` fix) | **50 / 50 (`100%`)** | 3 framework cases (`405`/`415`/`404`) caught a genuine Day-12 bug (`500`) |
| Spring Boot exceptions analyzed | **5** | Genuine logs from Day-05, Day-10, and Day-12 (plus `CR-01` found in Day-13) |
| Confirmed root causes | **5 / 5 (`100%`)** | Verified against actual logs, port checks, and source code |
| Generated SQL queries | **24** | Read-only across `studentdb`, `coursedb`, `marksdb` |
| Syntactically valid SQL queries | **24 / 24 (`100%`)** | Executed cleanly on MySQL `8.0` (`exit=0`) |
| Semantically exact SQL queries (first try) | **22 / 24 (`91.7%`)** | `Q02` assumed `'CSE'` (DB uses `'Computer Science'`); `Q17` dropped tie via `LIMIT 1` |
| Code review findings reported | **11** | Critical: `0`, High: `2`, Medium: `5`, Low: `4` |
| Verified findings | **11 / 11 (`100%`)** | Every finding tied to exact file path, line number, or schema constraint |
| Accepted & implemented improvements | **5** | `CR-01`, `CR-02`, `CR-03`, `CR-04`, `CR-09` |
| Deferred improvements (justified) | **6** | `CR-05`–`CR-08`, `CR-10`, `CR-11` (schema/arch/Day-14 scope) |
| Rejected AI suggestions | **2** | See `AI_OUTPUT_VALIDATION.md` (`PATCH /students/{id}/marks` & `score` column assumption) |

## Why Human & Automated Verification Remains Mandatory
Generative AI produced syntactically valid code, SQL, and REST test specs quickly, yet **three concrete discrepancies** would have slipped into production without execution and inspection:
1. Day-12's `GlobalExceptionHandler` silently turned `405`/`415`/`404` into `500`.
2. SQL `Q02` returned `0` rows because actual stored data used `'Computer Science'`, not `'CSE'`.
3. SQL `Q17` silently discarded a tied department (`'Electronics'`) due to `LIMIT 1`.

**Conclusion:** GenAI is a high-leverage accelerator for test generation, root-cause triage, SQL drafting, and code review — **not** a substitute for running tests, checking real schemas, and applying engineering judgment.

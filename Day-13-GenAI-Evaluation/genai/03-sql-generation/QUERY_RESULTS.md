# Exercise 3 — Verified SQL Execution Results

Executed **read-only** on **26 December 2026** against live MySQL `8.0` (`localhost:3306`) using `DB_USERNAME`/`DB_PASSWORD` from the environment (zero credentials stored; `email` column values never printed). Raw CLI output: [`postman/results/sql-execution-output.txt`](../../postman/results/sql-execution-output.txt).

## Pre-Execution Database Counts (`db-verification-before.txt`)

| Schema.Table | Row Count | Notes |
|---|---:|---|
| `studentdb.students` | **12** | 1 `Computer Science`, 1 `Electronics`, 10 `NULL` (legacy Day-04/06 rows) |
| `coursedb.courses` | **0** | Empty table (no permanent rows left after Day-12 cleanup) |
| `marksdb.marks` | **0** | Empty table (no permanent rows left after Day-12 cleanup) |
| `studentdb.courses` *(legacy)* | **5** | Pre-microservices Day-03/06 table |
| `studentdb.departments` *(legacy)* | **4** | Pre-microservices table |
| `studentdb.student_courses` *(legacy)* | **6** | Pre-microservices join table |
| `studentdb.marks` *(legacy)* | **0** | Legacy table uses `score`, NOT `marks` |

## Query-by-Query Verification Matrix (24 Generated Queries)

| ID | Category | Objective | Status | Actual Result | Correction Required? |
|---|---|---|---|---|---|
| Q01 | Basic | All students (no PII) | Pass | **12 rows** | No |
| Q02 | Basic | Students in `'CSE'` | **Partial** | **0 rows** (actual DB uses `'Computer Science'`) | **Yes** → use `'Computer Science'` in `VERIFIED_QUERIES.sql` |
| Q03 | Basic | Student with min ID | Pass | `1` / `Sai Manikanta` / `Computer Science` | No |
| Q04 | Basic | Name contains `'a'` | Pass | **12 rows** | No |
| Q05 | Basic | Sort alphabetically | Pass | **12 rows** (`Anika-81584c06` first) | No |
| Q06 | Basic | All courses (`coursedb`) | Pass (empty) | **0 rows** | No |
| Q07 | Basic | All marks (`marksdb`) | Pass (empty) | **0 rows** | No |
| Q08 | Aggregate | Count total students | Pass | `12` | No |
| Q09 | Aggregate | Count by department (`COALESCE`) | Pass | `UNASSIGNED=10`, `Computer Science=1`, `Electronics=1` | No |
| Q10 | Aggregate | Average marks | Pass (empty) | `NULL` | No |
| Q11 | Aggregate | Highest marks | Pass (empty) | `NULL` | No |
| Q12 | Aggregate | Lowest marks | Pass (empty) | `NULL` | No |
| Q13 | Aggregate | Total marks by student | Pass (empty) | **0 rows** | No |
| Q14 | Aggregate | Count courses | Pass | `0` | No |
| Q15 | Advanced | `GROUP BY` + `HAVING COUNT(*) > 1` | Pass | `UNASSIGNED=10` | No |
| Q16 | Advanced | Top 5 alphabetical (`LIMIT 5`) | Pass | **5 rows** | No |
| Q17 | Advanced | Largest department subquery | **Partial** | Returned only `Computer Science` (dropped tie `Electronics`!) | **Yes** → replace `LIMIT 1` with `HAVING COUNT(*) = MAX(...)` |
| Q18 | Advanced | `CASE` grade bands | Pass (empty) | **0 rows** | No |
| Q19 | Advanced | `NULL` / blank audit | Pass | **10** missing `department`; **0** missing `email` | No |
| Q20 | Advanced | Boundary marks (`0` or `100`) | Pass (empty) | **0 rows** | No |
| Q21 | Analysis | Duplicate email count (no PII) | Pass | `0` duplicate groups | No (note: DB lacks `UNIQUE` index on `email`) |
| Q22 | Analysis | Invalid marks `<0` or `>100` | Pass (empty) | **0 rows** | No (`chk_marks_range` also enforces in DB) |
| Q23 | Analysis | Inspect constraints (`information_schema`) | Pass | **20** constraint rows across 3 schemas | No |
| Q24 | Analysis | `EXPLAIN` on `marksdb.marks.student_id` | Pass | `type=ref`, `key=idx_marks_student_id`, `key_len=8`, `rows=1` | No |

## Summary Metrics
- **Generated SQL queries:** **24** (syntax valid & executed: **24 / 24 = 100%**)
- **Fully exact on first attempt (including semantic accuracy against real data):** **22 / 24 = 91.7%**
- **Partially correct requiring human refinement:** **2 / 24** (`Q02` assumed department code `'CSE'`; `Q17` dropped tie with `LIMIT 1`)
- **Failed / syntax errors:** **0**
- **Destructive statements executed:** **0** (original counts preserved!)

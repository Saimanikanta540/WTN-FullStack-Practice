# Exercise 1 — API Test Case Coverage Matrix

Maps all **50 AI-generated test cases** from [`AI_GENERATED_TEST_CASES.md`](AI_GENERATED_TEST_CASES.md) to execution channels (Postman Collection v2.1, JUnit/Mockito/`MockMvc`, and separate controlled outage verification).

| Module | Case IDs | Count | Postman Collection Folder | JUnit / MockMvc Coverage |
|---|---|---:|---|---|
| Student Service | `TC-STU-01` – `TC-STU-12` | 12 | `1. Student Service — AI Generated Tests` & `4. Validation and Negative Tests` | `StudentServiceApplicationTests` |
| Course Service | `TC-CRS-01` – `TC-CRS-10` | 10 | `2. Course Service — AI Generated Tests` & `4. Validation and Negative Tests` | `CourseServiceApplicationTests` |
| Marks Service | `TC-MRK-01` – `TC-MRK-15` | 15 | `3. Marks Service — AI Generated Tests` & `4. Validation and Negative Tests` | `MarksServiceApplicationTests` |
| Microservices Integration | `TC-INT-01` – `TC-INT-07` | 7 | `5. Eureka Registry`, `6. API Gateway`, `7. OpenFeign Integration`, `8. Resilience4J`, `9. Kafka Event Verification` | `StudentServiceApplicationTests`, `CourseCircuitBreakerTest`, `StudentEventProducerTest`, `StudentEventConsumerTest`, `MarksServiceApplicationTests` |
| Negative & Framework | `TC-NEG-01` – `TC-NEG-06` | 6 | `4. Validation and Negative Tests` (`TC-NEG-06` isolated in MockMvc/outage) | `StudentServiceApplicationTests`, `CourseServiceApplicationTests`, `MarksServiceApplicationTests` |
| **Total** | | **50** | **10 folders** | **All 5 services covered** |

## Excluded Non-Applicable Cases (Validated Against Source)
- **`PATCH /students/{id}/marks`** — existed in Day-05/06 monoliths, **not** exposed by Day-12/13 `StudentController`.
- **Email validation on `CourseRequest` / `MarksRequest`** — neither DTO contains an `email` field.
- **JWT / Auth `401`/`403` tests** — authentication is explicitly excluded from Day-12/13.
- **Duplicate marks uniqueness check** — `marksdb.marks` has no `UNIQUE(student_id, course_id)` constraint (multiple exam attempts allowed by current schema).

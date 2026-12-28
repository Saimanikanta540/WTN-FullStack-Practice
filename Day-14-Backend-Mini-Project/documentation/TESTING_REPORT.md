# Verification on 28 December 2026

## Independent Maven builds

Each application ran its own Maven wrapper with clean test package on Java 21. Business tests use H2 in MySQL compatibility mode and mock HTTP/Kafka collaborators. Live MySQL, Kafka and Eureka checks ran separately.

| Application | Tests | Result |
| --- | ---: | --- |
| Discovery | 1 | Pass |
| Gateway | 4 | Pass |
| Student | 12 | Pass |
| Course | 4 | Pass |
| Marks | 10 | Pass |

All 31 passed with no errors or skips. The Student rerun includes the after-commit and rollback check. See [Maven totals](../postman/results/maven.txt) and per-class Surefire reports in [results](../postman/results/). Gateway tests inspect route definitions, prefix stripping configuration, unknown paths and HTTP preflight on a random port (200 for both local origins and 403 for an untrusted origin). Real HTTP tests verified forwarding.

## Live run

All five health checks reported UP, with four Eureka clients. A second Student instance was later started on 8084. In [eight pairs of requests](../postman/results/distribution.txt), Gateway and Marks Feign each routed four requests to each instance. Headers X-Service-Instance and X-Student-Service-Instance identified the serving node.

The personal My Workspace collection 41403127-a2f471fb-bd82-4a26-ae19-059e172f46f9 contains 69 requests in 15 folders. Full workspace retrieval was compared with the tested collection, accounting for empty header arrays and generated Postman metadata. The exported v2.1 file passed schema validation. The first local attempt exposed a reserved sandbox variable, a health path error and an overly broad mutation guard. Corrected these and reran the downloaded export through Newman on port 18080.

- Normal run: 64 HTTP requests, 43 positive and 21 expected negative, 135 assertions passed, zero failures. Five conditional probes skipped by design. [CLI](../postman/results/newman.txt), [JUnit XML](../postman/results/newman.xml), [JSON](../postman/results/summary.json).
- Controlled probes: five additional requests, two assertions each, all passed. See [recovery](FAILURE_RECOVERY.md). The combined 145 assertion count spans separate runs.
- Swagger UI executed GET by ID and POST on each service. See [OpenAPI](../postman/results/openapi.txt) and [POST cleanup](../postman/results/swagger-create.txt).
- Temporary student 34, course 14 and marks 20 (91) were read in their owning databases. Feign returned the same IDs. Registration produced no automatic mark. Invalid and duplicate submissions did not produce additional registration acknowledgements. Seven successful registration ACKs matched seven consumed IDs across the verification runs. One broker-offline registration had no ACK.
- Original rows matched after cleanup. See [preservation](../postman/results/preservation.txt). No DDL or sample SQL execution. The Kafka log and database identity sequences advanced.
- The connected Postman plugin supported workspace operations. Desktop accessibility exposed only one descendant during preflight. No Postman Desktop request or Runner screenshots were obtained. Browser evidence and text reports are identified separately in the [index](../README.md).

The ad hoc Newman installation was confined to ignored runtime tooling. Its npm audit reported 20 transitive findings (7 moderate, 12 high, 1 critical). Do not run untrusted collections. This tooling is not packaged with the five Java applications.

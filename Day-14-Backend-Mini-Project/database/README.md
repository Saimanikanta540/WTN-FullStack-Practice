# MySQL 8 setup

Use the existing server with studentdb, coursedb and marksdb. Export DB_HOST, DB_PORT, DB_USERNAME and DB_PASSWORD privately before running each business application. Hibernate validates existing tables. It does not initialize them.

1. 01-create-databases.sql is optional reference DDL for a new installation only. Skip on the lab server.
2. 02 through 04 use CREATE TABLE IF NOT EXISTS. The student script includes the two legacy studentdb FK targets before students. These statements cannot repair an incompatible table. Compare SHOW CREATE TABLE before considering migrations.
3. 05 is optional sample data for an isolated teaching database. It bypasses registration and Kafka. Use the collection instead for normal demonstrations.
4. 06 contains read-only counts and range/duplicate checks. Verify the selected server before running.

On 28 December 2026 scripts 01–05 were inspected only. Definitions came from SHOW CREATE TABLE with generated sequence counters omitted. Script 06 was executed after cleanup. Results in order were 12, 0, 0, 0, 0. No new schema, DDL change, legacy record edit or automatic sample load occurred. Auto-increment counters advance when temporary rows are inserted and are intentionally left alone.

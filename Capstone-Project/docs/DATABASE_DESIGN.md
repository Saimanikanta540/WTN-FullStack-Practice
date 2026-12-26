# Proposed MySQL design

[init.sql](../database/init.sql) creates only six empty schemas on the existing MySQL 8 server, using `utf8mb4`. It has not been executed. Before an authorized run, verify the server and ownership of any matching names in Workbench. `IF NOT EXISTS` leaves existing schemas and their settings unchanged. Stop on an unexpected collision. Never target MOTOR or a student database.

Each owner will apply its own versioned Flyway migrations under `src/main/resources/db/migration`, including its own history table. Use separate credentials restricted to the relevant schema, migration privileges only for setup, and Hibernate `ddl-auto=validate`. Search, Gateway and Eureka have no schema. Cross-service IDs are logical references only. No cross-schema joins, reads or foreign keys.

## Tables and constraints

Phase 2 uses V1__Account.sql and V1__Profile.sql in the respective services. Auth retains nullable pending_name and pending_phone only until provisioning succeeds. Profile phone is mandatory in V1. The matching integration schemas have the suffix `_test`. Each has its own flyway_schema_history. Property V1__catalog.sql defines properties, property_images and event_outbox in estate_property_db and estate_property_db_test. Search uses no schema.

Unless specified, use non-null columns, a generated `id BIGINT` primary key, `BIGINT` references and UTC `created_at DATETIME(6)`. Use `updated_at DATETIME(6)` and an optimistic `version BIGINT` on mutable business rows. An asterisk marks a nullable field. Store enums as bounded strings with checks for the values in the [API contract](API_CONTRACTS.md). Use InnoDB.

| Schema and owner | Table | Columns beyond defaults | Constraints and indexes |
| --- | --- | --- | --- |
| `estate_auth_db` · Auth | `accounts` | `email VARCHAR(254)`, `password_hash VARCHAR(100)`, `role VARCHAR(16)`, `enabled BOOLEAN` | Unique normalized email, index `(role, enabled)`. Only BCrypt hashes. |
| `estate_user_db` · User | `user_profiles` | `account_id` as primary key instead of `id`, `display_name VARCHAR(100)`, `phone VARCHAR(20)*`, `city VARCHAR(100)*` | At most one profile per account. Account creation precedes profile creation. |
| `estate_property_db` · Property | `properties` | `agent_id`, `title VARCHAR(150)`, `description TEXT`, `property_type VARCHAR(24)`, `purpose VARCHAR(8)`, `price DECIMAL(15,2)`, `bhk SMALLINT*`, `area_sq_ft DECIMAL(12,2)`, `city VARCHAR(100)`, `locality VARCHAR(100)`, `address VARCHAR(255)`, `status VARCHAR(24)`, `moderation_reason VARCHAR(500)*`, `deal_completed_at DATETIME(6)*` | Positive price and area. Positive BHK where applicable. SOLD requires SALE and RENTED requires RENT. Index `(status, city, property_type, bhk, price)`, `(status, city, locality)`, `(agent_id, status)`. |
| `estate_property_db` · Property | `property_images` | `property_id`, `storage_key VARCHAR(100)`, `content_type VARCHAR(32)`, `size_bytes INT`, `position TINYINT` | One property to many images. Local FK to `properties.id` with restricted deletion. Unique key on storage key and another on `(property_id, position)`. Slots 1–5, bytes 1–5,242,880. |
| `estate_enquiry_db` · Enquiry | `enquiries` | `property_id`, `customer_id`, `agent_id`, `message VARCHAR(1000)`, `response VARCHAR(1000)*`, `responded_at DATETIME(6)*`, `status VARCHAR(16)` | RESPONDED requires reply and time. Index `(customer_id, created_at)`, `(agent_id, status, created_at)`, `(property_id)`. |
| `estate_visit_db` · Visit | `site_visits` | `property_id`, `customer_id`, `agent_id`, `starts_at DATETIME(6)`, `status VARCHAR(16)`, generated `confirmed_start DATETIME(6)*` | Unique `(agent_id, confirmed_start)`. Index `(customer_id, starts_at)`, `(agent_id, status, starts_at)`, `(property_id)`. |
| `estate_notification_db` · Notification | `notifications` | `event_id CHAR(36)`, `event_type VARCHAR(40)`, `entity_id`, `recipient_user_id`, `message VARCHAR(500)`, `occurred_at DATETIME(6)`, `read_at DATETIME(6)*` | Unique `event_id`. Index `(recipient_user_id, created_at, id)` and `(recipient_user_id, read_at)`. |

## Consistency decisions

- **Prices** use Java `BigDecimal` in INR, monthly for RENT and total for SALE. Validate scale before persistence. Only SOLD and RENTED carry a completion time. Approval and edits use a version check to prevent publication of an unseen revision.
- **Images** keep only generated storage keys and metadata in MySQL. Lock the listing while assigning slots or deleting. Stage validated files under the configured root, remove new files on rollback and delete retired files after commit. Reconcile orphan files on cleanup.
- **Visits** use fixed 30-minute slots beginning on the hour or half hour, checked in Asia/Kolkata and stored in UTC. Define `confirmed_start` as `CASE WHEN status = 'CONFIRMED' THEN starts_at ELSE NULL END`. The unique index permits several requests but only one confirmation per agent and slot across all properties. Convert duplicate-key and stale-version failures to 409. Cancellation frees the slot. Disallow past confirmations.
- **Delivery** adds one technical `event_outbox` table in each of Property, Enquiry and Visit only. It closes the gap between a database commit and an unavailable Kafka broker. Proposed columns are `event_id CHAR(36)` primary key, `topic VARCHAR(100)`, `entity_id BIGINT`, `envelope JSON`, `state VARCHAR(12)`, `attempts INT`, `next_attempt_at DATETIME(6)*`, `created_at DATETIME(6)` and `sent_at DATETIME(6)*`. Index `(state, next_attempt_at)`. See [retry handling](KAFKA_EVENTS.md).

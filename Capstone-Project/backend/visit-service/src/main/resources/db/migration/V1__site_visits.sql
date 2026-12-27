CREATE TABLE site_visits (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 property_id BIGINT NOT NULL, customer_id BIGINT NOT NULL, agent_id BIGINT NOT NULL,
 status VARCHAR(16) NOT NULL CHECK(status IN ('REQUESTED','CONFIRMED','REJECTED','CANCELLED','COMPLETED')),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, version BIGINT NOT NULL,
 response VARCHAR(1000),
 notes VARCHAR(1000), starts_at DATETIME(6) NOT NULL,
 confirmed_start DATETIME(6) GENERATED ALWAYS AS
   (CASE WHEN status='CONFIRMED' THEN starts_at ELSE NULL END) STORED,
 UNIQUE(agent_id,confirmed_start), INDEX(customer_id,starts_at), INDEX(agent_id,status,starts_at),
 INDEX(customer_id,created_at), INDEX(agent_id,status,created_at), INDEX(property_id)
);
CREATE TABLE event_outbox (
 event_id CHAR(36) PRIMARY KEY, topic VARCHAR(100) NOT NULL, entity_id BIGINT NOT NULL,
 envelope JSON NOT NULL, state VARCHAR(12) NOT NULL, attempts INT NOT NULL,
 next_attempt_at DATETIME(6), created_at DATETIME(6) NOT NULL, sent_at DATETIME(6),
 INDEX delivery(state,next_attempt_at)
);

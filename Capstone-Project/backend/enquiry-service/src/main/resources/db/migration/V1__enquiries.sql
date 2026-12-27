CREATE TABLE enquiries (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 property_id BIGINT NOT NULL, customer_id BIGINT NOT NULL, agent_id BIGINT NOT NULL,
 status VARCHAR(16) NOT NULL CHECK(status IN ('OPEN','RESPONDED','CLOSED')),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, version BIGINT NOT NULL,
 response VARCHAR(1000),
 message VARCHAR(1000) NOT NULL, responded_at DATETIME(6),
 CHECK(status <> 'RESPONDED' OR (response IS NOT NULL AND responded_at IS NOT NULL)),
 INDEX(customer_id,created_at), INDEX(agent_id,status,created_at), INDEX(property_id)
);
CREATE TABLE event_outbox (
 event_id CHAR(36) PRIMARY KEY, topic VARCHAR(100) NOT NULL, entity_id BIGINT NOT NULL,
 envelope JSON NOT NULL, state VARCHAR(12) NOT NULL, attempts INT NOT NULL,
 next_attempt_at DATETIME(6), created_at DATETIME(6) NOT NULL, sent_at DATETIME(6),
 INDEX delivery(state,next_attempt_at)
);

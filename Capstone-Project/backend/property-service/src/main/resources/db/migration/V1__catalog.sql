CREATE TABLE properties (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, agent_id BIGINT NOT NULL,
 title VARCHAR(150) NOT NULL, description TEXT NOT NULL,
 property_type VARCHAR(24) NOT NULL, purpose VARCHAR(8) NOT NULL,
 price DECIMAL(15,2) NOT NULL CHECK(price>0), bhk SMALLINT,
 area_sq_ft DECIMAL(12,2) NOT NULL CHECK(area_sq_ft>0),
 city VARCHAR(100) NOT NULL, locality VARCHAR(100) NOT NULL, address VARCHAR(255) NOT NULL,
 status VARCHAR(24) NOT NULL, moderation_reason VARCHAR(500), deal_completed_at DATETIME(6),
 created_at DATETIME(6) NOT NULL, updated_at DATETIME(6) NOT NULL, version BIGINT NOT NULL,
 CHECK ((property_type IN ('APARTMENT','VILLA','INDEPENDENT_HOUSE') AND bhk IS NOT NULL AND bhk>0)
 OR (property_type IN ('PLOT','COMMERCIAL') AND bhk IS NULL)),
 CHECK (purpose IN ('SALE','RENT')),
 CHECK (status IN ('PENDING_APPROVAL','REJECTED','AVAILABLE','SOLD','RENTED','INACTIVE')),
 CHECK ((status='SOLD' AND purpose='SALE' OR status='RENTED' AND purpose='RENT') AND deal_completed_at IS NOT NULL
 OR status NOT IN ('SOLD','RENTED') AND deal_completed_at IS NULL),
 INDEX catalog(status,city,property_type,bhk,price), INDEX location_idx(status,city,locality),
 INDEX ownership(agent_id,status)
);
CREATE TABLE property_images (
 id BIGINT AUTO_INCREMENT PRIMARY KEY, property_id BIGINT NOT NULL,
 storage_key VARCHAR(100) NOT NULL UNIQUE, content_type VARCHAR(32) NOT NULL,
 size_bytes INT NOT NULL CHECK(size_bytes BETWEEN 1 AND 5242880),
 position TINYINT NOT NULL CHECK(position BETWEEN 1 AND 5), created_at DATETIME(6) NOT NULL,
 FOREIGN KEY(property_id) REFERENCES properties(id), UNIQUE(property_id,position)
);
CREATE TABLE event_outbox (
 event_id CHAR(36) PRIMARY KEY, topic VARCHAR(100) NOT NULL, entity_id BIGINT NOT NULL,
 envelope JSON NOT NULL, state VARCHAR(12) NOT NULL, attempts INT NOT NULL,
 next_attempt_at DATETIME(6), created_at DATETIME(6) NOT NULL, sent_at DATETIME(6),
 INDEX delivery(state,next_attempt_at)
);

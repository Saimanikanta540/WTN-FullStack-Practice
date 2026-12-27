CREATE TABLE notifications (
 id BIGINT AUTO_INCREMENT PRIMARY KEY,
 event_id CHAR(36) NOT NULL UNIQUE, event_type VARCHAR(40) NOT NULL,
 recipient_user_id BIGINT NOT NULL, entity_id BIGINT NOT NULL,
 title VARCHAR(100) NOT NULL, message VARCHAR(500) NOT NULL,
 occurred_at DATETIME(6) NOT NULL, created_at DATETIME(6) NOT NULL, read_at DATETIME(6),
 INDEX(recipient_user_id,created_at,id), INDEX(recipient_user_id,read_at)
);

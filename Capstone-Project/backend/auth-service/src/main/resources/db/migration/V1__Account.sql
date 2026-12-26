CREATE TABLE accounts (
 id BIGINT PRIMARY KEY AUTO_INCREMENT,
 email VARCHAR(254) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL,
 role VARCHAR(16) NOT NULL,
 enabled BOOLEAN NOT NULL,
 pending_name VARCHAR(100),
 pending_phone VARCHAR(20),
 created_at DATETIME(6) NOT NULL,
 updated_at DATETIME(6) NOT NULL,
 version BIGINT NOT NULL,
 INDEX account_filter(role, enabled)
);

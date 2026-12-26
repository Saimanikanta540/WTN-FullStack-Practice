CREATE TABLE user_profiles (
 account_id BIGINT PRIMARY KEY,
 display_name VARCHAR(100) NOT NULL,
 phone VARCHAR(20) NOT NULL,
 city VARCHAR(100),
 created_at DATETIME(6) NOT NULL,
 updated_at DATETIME(6) NOT NULL,
 version BIGINT NOT NULL
);

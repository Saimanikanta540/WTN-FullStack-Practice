-- Manual bootstrap for the existing local MySQL 8 server, after approval.
-- Verify the target and ownership of any pre-existing names before running.
-- Tables belong to each service's Flyway migrations. No accounts or grants here.
CREATE DATABASE IF NOT EXISTS estate_auth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS estate_user_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS estate_property_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS estate_enquiry_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS estate_visit_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE DATABASE IF NOT EXISTS estate_notification_db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

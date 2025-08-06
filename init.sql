-- MySQL 初始化腳本
-- 確保資料庫和用戶正確設置

CREATE DATABASE IF NOT EXISTS text_interpreter_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 創建用戶並授予權限
CREATE USER IF NOT EXISTS 'user'@'%' IDENTIFIED BY 'user123';
GRANT ALL PRIVILEGES ON text_interpreter_db.* TO 'user'@'%';
FLUSH PRIVILEGES;

-- 使用資料庫
USE text_interpreter_db;

-- 這裡可以添加任何初始化表格或數據
-- 例如：創建基本的用戶表等
-- (FastAPI 會通過 Alembic 自動創建表格)

-- 顯示設置完成
SELECT 'Database initialization completed!' as status;

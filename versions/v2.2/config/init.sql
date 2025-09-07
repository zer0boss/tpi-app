-- TPI 数据库初始化脚本
-- 创建数据库
CREATE DATABASE IF NOT EXISTS tpi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tpi;

-- 创建数据库用户
CREATE USER IF NOT EXISTS 'zeroboss'@'%' IDENTIFIED BY 'zhongbo8';
GRANT ALL PRIVILEGES ON tpi.* TO 'zeroboss'@'%';
FLUSH PRIVILEGES;

-- 创建产品表
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(100) UNIQUE,
    product_name VARCHAR(500) NOT NULL,
    product_img VARCHAR(500),
    previous_price DECIMAL(10,2),
    current_price DECIMAL(10,2),
    guide_price DECIMAL(10,2),
    trade_price DECIMAL(10,2),
    type VARCHAR(10),
    label VARCHAR(100),
    bili DECIMAL(10,2),
    source_url VARCHAR(1000),
    response_data JSON,
    company_code VARCHAR(100),
    manufacturer VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    is_distributor BOOLEAN DEFAULT FALSE,
    price_segment VARCHAR(50),
    comprehensive_price_segment VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_product_id (product_id),
    INDEX idx_product_name (product_name),
    INDEX idx_created_at (created_at),
    INDEX idx_current_price (current_price),
    INDEX idx_manufacturer (manufacturer),
    INDEX idx_is_active (is_active),
    INDEX idx_is_distributor (is_distributor),
    INDEX idx_price_segment (price_segment)
);

-- 创建历史价格表
CREATE TABLE IF NOT EXISTS price_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id VARCHAR(100) NOT NULL,
    money_day DATE NOT NULL,
    money DECIMAL(10,2) NOT NULL,
    bili DECIMAL(5,2) DEFAULT 0.0,
    type INT DEFAULT 1,
    source_url VARCHAR(1000),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_product_id (product_id),
    INDEX idx_money_day (money_day),
    INDEX idx_money (money),
    UNIQUE KEY unique_price_entry (product_id, money_day, type),
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- 创建API响应日志表
CREATE TABLE IF NOT EXISTS api_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    url VARCHAR(1000),
    status_code INT,
    response_size INT,
    product_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_url (url(255)),
    INDEX idx_created_at (created_at)
);

-- 创建用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 插入默认管理员用户 (用户名: admin, 密码: admin123)
INSERT IGNORE INTO users (username, password, email, role) VALUES
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@tpi.com', 'admin');

-- 插入测试产品数据
INSERT IGNORE INTO products (product_id, product_name, product_img, current_price, guide_price, trade_price, type, label, company_code, manufacturer, is_active, is_distributor, price_segment, comprehensive_price_segment) VALUES
('PROD001', '中华香烟(硬)', 'https://example.com/images/zhonghua_hard.jpg', 45.00, 42.00, 40.00, '1', '高端', 'ZH001', '上海烟草集团', TRUE, FALSE, '一类', '高价'),
('PROD002', '芙蓉王(硬)', 'https://example.com/images/furongwang_hard.jpg', 25.00, 23.00, 21.00, '1', '中高端', 'FW001', '湖南中烟', TRUE, FALSE, '一类', '中价'),
('PROD003', '玉溪(软)', 'https://example.com/images/yuxi_soft.jpg', 23.00, 21.00, 19.00, '1', '中高端', 'YX001', '云南中烟', TRUE, FALSE, '一类', '中价'),
('PROD004', '黄鹤楼(硬)', 'https://example.com/images/huanghelou_hard.jpg', 19.00, 17.00, 15.00, '2', '中端', 'HH001', '湖北中烟', TRUE, FALSE, '二类', '中低价'),
('PROD005', '利群(软)', 'https://example.com/images/liqun_soft.jpg', 15.00, 14.00, 12.00, '2', '中低端', 'LQ001', '浙江中烟', TRUE, FALSE, '二类', '低价');

-- 插入测试价格历史数据
INSERT IGNORE INTO price_history (product_id, money_day, money, bili, type, source_url) VALUES
('PROD001', '2024-08-01', 45.00, 1.07, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD001', '2024-08-05', 46.50, 1.11, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD001', '2024-08-10', 44.80, 1.07, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD002', '2024-08-01', 25.00, 1.09, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD002', '2024-08-05', 25.50, 1.11, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD002', '2024-08-10', 24.80, 1.08, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD003', '2024-08-01', 23.00, 1.10, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD003', '2024-08-05', 23.50, 1.12, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD003', '2024-08-10', 22.80, 1.09, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD004', '2024-08-01', 19.00, 1.12, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD004', '2024-08-05', 19.50, 1.15, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD004', '2024-08-10', 18.80, 1.11, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD005', '2024-08-01', 15.00, 1.07, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD005', '2024-08-05', 15.50, 1.11, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/'),
('PROD005', '2024-08-10', 14.80, 1.06, 1, 'https://www.yanjiuchacha.com/api/market/atProduct/');
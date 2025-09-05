-- 卷烟价格监测系统数据库初始化脚本
CREATE DATABASE IF NOT EXISTS tobacco_price_db;
USE tobacco_price_db;

-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(100) UNIQUE,
    role ENUM('admin', 'user') DEFAULT 'user',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 产品表
CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    brand VARCHAR(50),
    category VARCHAR(50),
    barcode VARCHAR(50) UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 价格记录表
CREATE TABLE IF NOT EXISTS price_records (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    region VARCHAR(50),
    source VARCHAR(100),
    recorded_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_date (product_id, recorded_date)
);

-- 插入测试数据
INSERT INTO products (name, brand, category, barcode, description) VALUES
('中华香烟(硬)', '中华', '香烟', '6901028075718', '中华经典硬盒香烟'),
('芙蓉王(硬)', '芙蓉王', '香烟', '6901028193061', '芙蓉王经典硬盒香烟'),
('玉溪(软)', '玉溪', '香烟', '6901028317121', '玉溪软盒香烟'),
('黄鹤楼(硬)', '黄鹤楼', '香烟', '6901028185394', '黄鹤楼硬盒香烟'),
('利群(软)', '利群', '香烟', '6901028207079', '利群软盒香烟');

-- 插入测试价格数据
INSERT INTO price_records (product_id, price, region, source, recorded_date) VALUES
(1, 45.00, '北京', '批发市场', '2024-08-01'),
(1, 46.50, '上海', '批发市场', '2024-08-05'),
(1, 44.80, '广州', '批发市场', '2024-08-10'),
(2, 25.00, '北京', '批发市场', '2024-08-01'),
(2, 25.50, '上海', '批发市场', '2024-08-05'),
(2, 24.80, '广州', '批发市场', '2024-08-10'),
(3, 23.00, '北京', '批发市场', '2024-08-01'),
(3, 23.50, '上海', '批发市场', '2024-08-05'),
(3, 22.80, '广州', '批发市场', '2024-08-10'),
(4, 19.00, '北京', '批发市场', '2024-08-01'),
(4, 19.50, '上海', '批发市场', '2024-08-05'),
(4, 18.80, '广州', '批发市场', '2024-08-10'),
(5, 15.00, '北京', '批发市场', '2024-08-01'),
(5, 15.50, '上海', '批发市场', '2024-08-05'),
(5, 14.80, '广州', '批发市场', '2024-08-10');

-- 创建默认管理员用户 (用户名: admin, 密码: admin123)
INSERT INTO users (username, password, email, role) VALUES
('admin', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin@tobacco.com', 'admin');
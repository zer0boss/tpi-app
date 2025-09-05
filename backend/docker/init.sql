-- 初始化数据库脚本
-- 创建表结构

-- 创建产品表
CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    product_id VARCHAR(50) UNIQUE NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    product_img TEXT,
    current_price DECIMAL(10,2),
    guide_price DECIMAL(10,2),
    trade_price DECIMAL(10,2),
    bili DECIMAL(5,2),
    type VARCHAR(100),
    label VARCHAR(100),
    company_code VARCHAR(50),
    manufacturer VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    is_distributor VARCHAR(10),
    price_segment VARCHAR(50),
    comprehensive_price_segment VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建价格历史表
CREATE TABLE IF NOT EXISTS price_history (
    id SERIAL PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL,
    money DECIMAL(10,2),
    money_day DATE,
    bili DECIMAL(5,2),
    changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(product_id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_products_name ON products(product_name);
CREATE INDEX IF NOT EXISTS idx_products_manufacturer ON products(manufacturer);
CREATE INDEX IF NOT EXISTS idx_products_price_segment ON products(price_segment);
CREATE INDEX IF NOT EXISTS idx_price_history_product_id ON price_history(product_id);
CREATE INDEX IF NOT EXISTS idx_price_history_date ON price_history(money_day);

-- 插入示例数据
INSERT INTO products (product_id, product_name, current_price, guide_price, trade_price, bili, type, manufacturer, is_distributor, price_segment, comprehensive_price_segment) VALUES
('P001', '示例产品1', 100.00, 95.00, 90.00, 5.26, '类型A', '制造商1', '是', '高端', '综合高端'),
('P002', '示例产品2', 50.00, 45.00, 40.00, 11.11, '类型B', '制造商2', '否', '中端', '综合中端'),
('P003', '示例产品3', 200.00, 180.00, 170.00, 11.11, '类型C', '制造商1', '是', '高端', '综合高端')
ON CONFLICT (product_id) DO NOTHING;

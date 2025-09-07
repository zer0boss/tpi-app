# TPI 数据库配置和初始化

## 1. 数据库配置

### 数据库连接配置
```python
# 数据库配置
DB_CONFIG = {
    'host': '192.168.1.239',
    'user': 'zeroboss',
    'password': 'zhongbo8',
    'database': 'tpi',
    'port': 3306,
    'charset': 'utf8mb4',
    'autocommit': True
}
```

### 环境变量配置
在 `.env` 文件中配置数据库连接参数：
```bash
# 数据库配置
DB_HOST=192.168.1.239
DB_PORT=3306
DB_NAME=tpi
DB_USER=zeroboss
DB_PASSWORD=zhongbo8
```

## 2. 数据库初始化代码

### 数据库连接函数
```python
import threading
import pymysql

# 数据库连接池（线程安全）
_db_lock = threading.Lock()
_db_connection = None

def _get_db_connection():
    """获取数据库连接（线程安全，带详细错误诊断）"""
    global _db_connection
    with _db_lock:
        try:
            # 检查连接是否有效
            if _db_connection is not None and _db_connection.open:
                try:
                    # 测试连接有效性
                    _db_connection.ping(reconnect=True)
                    return _db_connection
                except Exception:
                    _db_connection = None
            
            if _db_connection is None:
                print(f'🔄 正在连接数据库: {DB_CONFIG["host"]}:{DB_CONFIG["port"]}')
                _db_connection = pymysql.connect(**DB_CONFIG)
                print(f'✅ 数据库连接成功: {DB_CONFIG["host"]}:{DB_CONFIG["port"]}')
                
                # 测试连接
                cursor = _db_connection.cursor()
                cursor.execute("SELECT VERSION()")
                version = cursor.fetchone()
                print(f'📊 MySQL版本: {version[0] if version else "未知"}')
                cursor.close()
                
            return _db_connection
            
        except pymysql.err.OperationalError as e:
            error_code, error_msg = e.args
            if error_code == 1045:
                print(f'❌ 数据库认证失败: 用户名或密码错误')
            elif error_code == 2003:
                print(f'❌ 数据库连接失败: 无法连接到 {DB_CONFIG["host"]}:{DB_CONFIG["port"]}')
            else:
                print(f'❌ 数据库操作错误: {error_msg}')
            return None
            
        except Exception as e:
            print(f'❌ 数据库连接失败: {type(e).__name__}: {e}')
            print(f'📍 连接配置: {DB_CONFIG["host"]}:{DB_CONFIG["port"]}, 数据库: {DB_CONFIG["database"]}')
            return None
```

### 数据库初始化函数
```python
def _init_database():
    """初始化数据库和表"""
    try:
        conn = pymysql.connect(**DB_CONFIG)
        cursor = conn.cursor()
        
        # 使用TPI数据库
        cursor.execute("USE tpi")
        
        # 检查并更新表结构（处理字段变更）
        cursor.execute("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'tpi' AND table_name = 'products'")
        table_exists = cursor.fetchone()[0] > 0
        
        if table_exists:
            print('🔄 检查并更新产品表结构...')
            cursor.execute("SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = 'tpi' AND table_name = 'products'")
            existing_columns = [row[0] for row in cursor.fetchall()]
            
            # 处理字段变更
            if 'zmoney' in existing_columns and 'current_price' not in existing_columns:
                cursor.execute("ALTER TABLE products CHANGE zmoney current_price DECIMAL(10,2)")
                print('✅ 已更新字段: zmoney → current_price')
            elif 'current_price' not in existing_columns:
                cursor.execute("ALTER TABLE products ADD COLUMN current_price DECIMAL(10,2)")
                print('✅ 已添加字段: current_price')
            
            # 添加缺失字段
            fields_to_add = {
                'product_img': "VARCHAR(500)",
                'guide_price': "DECIMAL(10,2)",
                'trade_price': "DECIMAL(10,2)",
                'type': "VARCHAR(10)",
                'label': "VARCHAR(100)",
                'previous_price': "DECIMAL(10,2)",
                'current_price': "DECIMAL(10,2)",
                'bili': "DECIMAL(10,2)",
                'source_url': "VARCHAR(1000)",
                'response_data': "JSON"
            }
            
            for field, field_type in fields_to_add.items():
                if field not in existing_columns:
                    cursor.execute(f"ALTER TABLE products ADD COLUMN {field} {field_type}")
                    print(f'✅ 已添加字段: {field}')
                    
        else:
            # 创建新表
            print('🆕 创建产品表...')
            cursor.execute("""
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
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                    INDEX idx_product_id (product_id),
                    INDEX idx_product_name (product_name),
                    INDEX idx_created_at (created_at),
                    INDEX idx_current_price (current_price)
                )
            """)
            print('✅ 已创建产品表')

        # 检查历史价格表
        cursor.execute("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'tpi' AND table_name = 'price_history'")
        price_table_exists = cursor.fetchone()[0] > 0
        
        if not price_table_exists:
            print('🆕 创建历史价格表...')
            cursor.execute("""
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
                )
            """)
            print('✅ 已创建历史价格表')
        else:
            # 检查并更新历史价格表结构
            print('🔄 检查并更新历史价格表结构...')
            cursor.execute("SELECT COLUMN_NAME FROM information_schema.columns WHERE table_schema = 'tpi' AND table_name = 'price_history'")
            existing_price_columns = [row[0] for row in cursor.fetchall()]
            
            # 添加缺失字段（按依赖关系排序）
            price_fields_to_add = [
                ('money', "DECIMAL(10,2)"),
                ('money_day', "DATE"),
                ('bili', "DECIMAL(5,2) DEFAULT 0.0"),
                ('type', "INT DEFAULT 1"),
                ('source_url', "VARCHAR(1000)"),
                ('created_at', "TIMESTAMP DEFAULT CURRENT_TIMESTAMP"),
                ('updated_at', "TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP")
            ]
            
            for field, field_type in price_fields_to_add:
                if field not in existing_price_columns:
                    try:
                        cursor.execute(f"ALTER TABLE price_history ADD COLUMN {field} {field_type}")
                        print(f'✅ 已添加字段: {field}')
                    except Exception as e:
                        print(f'⚠️ 添加字段 {field} 失败: {e}')
            
            # 添加索引和约束
            try:
                cursor.execute("CREATE INDEX idx_product_id ON price_history(product_id)")
                print('✅ 已添加索引: idx_product_id')
            except:
                pass
                
            try:
                cursor.execute("CREATE INDEX idx_money_day ON price_history(money_day)")
                print('✅ 已添加索引: idx_money_day')
            except:
                pass
            
            try:
                cursor.execute("CREATE UNIQUE INDEX unique_price_entry ON price_history(product_id, money_day, type)")
                print('✅ 已添加唯一约束')
            except:
                pass  # 约束已存在
        
        
        # 创建API响应日志表
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS api_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                url VARCHAR(1000),
                status_code INT,
                response_size INT,
                product_count INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_url (url(255)),
                INDEX idx_created_at (created_at)
            )
        """)
        
        conn.commit()
        cursor.close()
        conn.close()
        print('✅ 数据库初始化完成')
        return True
    except Exception as e:
        print(f'❌ 数据库初始化失败: {e}')
        return False
```

## 3. 数据库用户创建SQL

```sql
-- 创建数据库用户
CREATE USER 'zeroboss'@'%' IDENTIFIED BY 'zhongbo8';

-- 创建数据库
CREATE DATABASE IF NOT EXISTS tpi CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 授予必要权限
GRANT ALL PRIVILEGES ON tpi.* TO 'zeroboss'@'%';

-- 刷新权限
FLUSH PRIVILEGES;
```

## 4. 表结构说明

### products 表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT AUTO_INCREMENT PRIMARY KEY | 主键 |
| product_id | VARCHAR(100) UNIQUE | 产品ID |
| product_name | VARCHAR(500) NOT NULL | 产品名称 |
| product_img | VARCHAR(500) | 产品图片URL |
| previous_price | DECIMAL(10,2) | 上次价格 |
| current_price | DECIMAL(10,2) | 当前价格 |
| guide_price | DECIMAL(10,2) | 指导价格 |
| trade_price | DECIMAL(10,2) | 批发价格 |
| type | VARCHAR(10) | 产品类型 |
| label | VARCHAR(100) | 标签 |
| bili | DECIMAL(10,2) | 比例 |
| source_url | VARCHAR(1000) | 数据来源URL |
| response_data | JSON | 原始响应数据 |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

### price_history 表
| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INT AUTO_INCREMENT PRIMARY KEY | 主键 |
| product_id | VARCHAR(100) NOT NULL | 产品ID |
| money_day | DATE NOT NULL | 价格日期 |
| money | DECIMAL(10,2) NOT NULL | 价格 |
| bili | DECIMAL(5,2) DEFAULT 0.0 | 比例 |
| type | INT DEFAULT 1 | 类型 |
| source_url | VARCHAR(1000) | 数据来源URL |
| created_at | TIMESTAMP | 创建时间 |
| updated_at | TIMESTAMP | 更新时间 |

## 5. 常用数据库操作

### 连接测试
```bash
# MySQL连接测试
mysql -h 192.168.1.239 -P 3306 -u zeroboss -p
```

### 数据库备份
```bash
# 备份数据库
mysqldump -h 192.168.1.239 -P 3306 -u zeroboss -p tpi > tpi_backup.sql
```

### 数据库恢复
```bash
# 恢复数据库
mysql -h 192.168.1.239 -P 3306 -u zeroboss -p tpi < tpi_backup.sql
```

## 6. 故障排除

### 常见错误及解决方案

1. **连接失败 (2003错误)**
   - 检查数据库服务是否启动
   - 检查网络连接和防火墙设置
   - 确认数据库配置参数正确

2. **认证失败 (1045错误)**
   - 检查用户名和密码
   - 确认用户权限设置
   - 检查MySQL用户表配置

3. **表不存在错误**
   - 运行数据库初始化函数
   - 检查数据库名称是否正确
   - 确认表创建权限

4. **字段不存在错误**
   - 运行表结构更新代码
   - 检查字段名称是否正确
   - 确认数据库版本兼容性
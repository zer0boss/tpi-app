import os
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from datetime import datetime, date
from decimal import Decimal

app = Flask(__name__)
# 配置CORS以支持开发和生产环境
CORS(app, origins=[
    'http://localhost:5173',  # Vite开发服务器
    'http://localhost:3000',  # Node.js开发服务器
    'http://127.0.0.1:5173',  # Vite开发服务器(IP)
    'http://127.0.0.1:3000',  # Node.js开发服务器(IP)
    'http://localhost',       # 生产环境
    'http://127.0.0.1',      # 生产环境(IP)
    'https://localhost',      # 生产环境(HTTPS)
    'https://127.0.0.1',     # 生产环境(IP, HTTPS)
    '*'                       # 其他源（在生产环境中可能需要限制）
], supports_credentials=True)

# 从环境变量获取数据库配置
DB_CONFIG = {
    'host': os.environ.get('DB_HOST', '192.168.1.239'),
    'port': int(os.environ.get('DB_PORT', 3306)),
    'database': os.environ.get('DB_NAME', 'tpi'),
    'user': os.environ.get('DB_USER', 'zeroboss'),
    'password': os.environ.get('DB_PASSWORD', 'zhongbo8')
}

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

def serialize_datetime(obj):
    if isinstance(obj, (datetime, date)):
        return obj.isoformat()
    elif isinstance(obj, Decimal):
        return float(obj)
    return obj

def serialize_row(cursor, row):
    """将MySQL查询结果行转换为字典"""
    columns = [desc[0] for desc in cursor.description]
    result = dict(zip(columns, row))
    
    # 处理特殊数据类型
    for key, value in result.items():
        result[key] = serialize_datetime(value)
    
    return result

@app.route('/api/products', methods=['GET'])
def get_products():
    """获取产品列表"""
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 20))
        search = request.args.get('search', '')
        sort_by = request.args.get('sort_by', 'product_name')
        sort_order = request.args.get('sort_order', 'ASC')
        show_inactive = request.args.get('show_inactive', '0')
        
        # New filters
        product_type = request.args.get('type', '')
        manufacturer = request.args.get('manufacturer', '')
        is_distributor = request.args.get('is_distributor', '')
        price_segment = request.args.get('price_segment', '')
        comprehensive_price_segment = request.args.get('comprehensive_price_segment', '')
        min_price = request.args.get('min_price', '')
        max_price = request.args.get('max_price', '')

        offset = (page - 1) * limit
        
        connection = get_db_connection()
        cursor = connection.cursor()
        
        base_query = """
            SELECT p.id, p.product_id, p.product_name, p.product_img, p.current_price, 
                   p.guide_price, p.trade_price, p.bili, p.type, p.label, p.company_code, p.manufacturer, p.is_active, p.is_distributor, p.price_segment, p.comprehensive_price_segment, p.created_at, p.updated_at
            FROM products p
        """
        
        where_conditions = []
        params = []
        
        if show_inactive != '1':
            where_conditions.append("p.is_active = 1")
        if search:
            where_conditions.append("p.product_name LIKE %s")
            params.append(f"%{search}%")
        if product_type:
            where_conditions.append("p.type = %s")
            params.append(product_type)
        if manufacturer:
            # Handle multiple manufacturers (comma-separated)
            manufacturers = [m.strip() for m in manufacturer.split(',') if m.strip()]
            if manufacturers:
                placeholders = ','.join(['%s' for _ in manufacturers])
                where_conditions.append(f"p.manufacturer IN ({placeholders})")
                params.extend(manufacturers)
        if is_distributor:
            where_conditions.append("p.is_distributor = %s")
            params.append(is_distributor)
        if price_segment:
            # Handle multiple price segments (comma-separated)
            segments = [s.strip() for s in price_segment.split(',') if s.strip()]
            if segments:
                placeholders = ','.join(['%s' for _ in segments])
                where_conditions.append(f"p.price_segment IN ({placeholders})")
                params.extend(segments)
        if comprehensive_price_segment:
            where_conditions.append("p.comprehensive_price_segment = %s")
            params.append(comprehensive_price_segment)
        if min_price:
            where_conditions.append("p.guide_price >= %s")
            params.append(min_price)
        if max_price:
            where_conditions.append("p.guide_price <= %s")
            params.append(max_price)

        where_clause = " WHERE " + " AND ".join(where_conditions) if where_conditions else ""
        
        # Sorting
        valid_sort_columns = ['product_name', 'current_price', 'guide_price']
        if sort_by not in valid_sort_columns and sort_by != 'premium':
            sort_by = 'product_name' # Default sort
            
        if sort_by == 'premium':
            order_clause = f" ORDER BY (p.current_price - p.guide_price) {sort_order}"
        else:
            order_clause = f" ORDER BY p.{sort_by} {sort_order}"
        
        # Pagination
        limit_clause = " LIMIT %s OFFSET %s"
        
        # Execute query
        final_params = params + [limit, offset]
        query = base_query + where_clause + order_clause + limit_clause
        cursor.execute(query, final_params)
        products = cursor.fetchall()
        
        # Convert to dict format
        products_list = [serialize_row(cursor, row) for row in products]
        
        # Get total count
        count_query = "SELECT COUNT(*) FROM products p" + where_clause
        cursor.execute(count_query, params)
        total_result = cursor.fetchone()
        total = total_result[0] if total_result else 0
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'products': products_list,
            'total': total,
            'page': page,
            'limit': limit
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/manufacturers', methods=['GET'])
def get_manufacturers():
    """获取所有生产企业列表"""
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        
        query = "SELECT DISTINCT manufacturer FROM products WHERE manufacturer IS NOT NULL AND manufacturer != '' ORDER BY manufacturer"
        cursor.execute(query)
        manufacturers_result = cursor.fetchall()
        manufacturers = [row[0] for row in manufacturers_result]
        
        cursor.close()
        connection.close()
        
        return jsonify(manufacturers)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/products/<product_id>/price-history', methods=['GET'])
def get_price_history(product_id):
    """获取产品价格历史"""
    try:
        days = int(request.args.get('days', 1095))
        
        connection = get_db_connection()
        cursor = connection.cursor()
        
        query = """
            SELECT ph.money, ph.money_day, ph.bili, ph.changed_at, p.guide_price, p.trade_price
            FROM price_history ph
            JOIN products p ON ph.product_id = p.product_id
            WHERE ph.product_id = %s
            AND ph.money_day >= DATE_SUB(CURDATE(), INTERVAL %s DAY)
            ORDER BY ph.money_day ASC
        """
        
        cursor.execute(query, (product_id, days))
        history = cursor.fetchall()
        
        # Convert to dict format
        history_list = [serialize_row(cursor, row) for row in history]
        
        cursor.close()
        connection.close()
        
        return jsonify({'history': history_list})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    """获取仪表盘数据"""
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        
        cursor.execute("SELECT COUNT(*) FROM products WHERE is_active = 1")
        total_products_result = cursor.fetchone()
        total_products = total_products_result[0] if total_products_result else 0
        
        cursor.execute("SELECT COUNT(*) FROM products WHERE current_price < guide_price AND is_active = 1")
        inverted_products_result = cursor.fetchone()
        inverted_products = inverted_products_result[0] if inverted_products_result else 0
        
        cursor.execute("""
            SELECT p.product_name, p.current_price, p.bili, p.updated_at
            FROM products p
            WHERE p.is_active = 1
            ORDER BY p.updated_at DESC
            LIMIT 5
        """)
        recent_changes = cursor.fetchall()
        
        # Convert to dict format
        recent_changes_list = [serialize_row(cursor, row) for row in recent_changes]
        
        cursor.close()
        connection.close()
        
        return jsonify({
            'total_products': total_products,
            'inverted_products': inverted_products,
            'recent_changes': recent_changes_list
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/price-index', methods=['GET'])
def get_price_index():
    """计算每日综合价格指数"""
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        base_date_str = "2022-09-19"

        query_all = "SELECT money_day, AVG(money) as avg_price FROM price_history GROUP BY money_day ORDER BY money_day ASC"
        cursor.execute(query_all)
        daily_avg_prices = cursor.fetchall()

        if not daily_avg_prices:
            return jsonify({'error': 'No price data available'}), 404

        query_base = "SELECT AVG(money) as base_price FROM price_history WHERE money_day = %s"
        cursor.execute(query_base, (base_date_str,))
        base_data = cursor.fetchone()
        
        base_price = base_data[0] if base_data and base_data[0] else daily_avg_prices[0][1]
        
        price_index_history = []
        for record in daily_avg_prices:
            if str(record[0]) >= base_date_str:
                index_value = (record[1] / base_price) * 100
                price_index_history.append({
                    'date': str(record[0]),
                    'index': round(float(index_value), 2)
                })
        
        latest_index = price_index_history[-1] if price_index_history else None
        
        cursor.close()
        connection.close()

        return jsonify({
            'latest_index': latest_index,
            'history': price_index_history
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/products/<int:product_db_id>', methods=['GET'])
def get_product_details(product_db_id):
    """获取单个产品详情"""
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        
        query = "SELECT * FROM products WHERE id = %s"
        cursor.execute(query, (product_db_id,))
        product = cursor.fetchone()
        
        cursor.close()
        connection.close()
        
        if product:
            return json.dumps(product, default=serialize_datetime, ensure_ascii=False), 200, {'Content-Type': 'application/json'}
        else:
            return jsonify({'error': 'Product not found'}), 404
            
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/products/<int:product_db_id>', methods=['PUT'])
def update_product(product_db_id):
    """更新产品信息"""
    try:
        data = request.get_json()
        
        connection = get_db_connection()
        cursor = connection.cursor()
        
        update_fields = []
        params = []
        param_index = 1
        
        editable_fields = ['product_name', 'guide_price', 'trade_price', 'type', 'manufacturer', 'company_code', 'is_active', 'is_distributor', 'price_segment', 'comprehensive_price_segment']
        
        for field in editable_fields:
            if field in data:
                update_fields.append(f"{field} = %s")
                params.append(data[field])
                param_index += 1
        
        if not update_fields:
            return jsonify({'error': 'No fields to update'}), 400
            
        params.append(product_db_id)
        
        query = f"UPDATE products SET {', '.join(update_fields)} WHERE id = %s"
        
        cursor.execute(query, params)
        connection.commit()
        
        cursor.close()
        connection.close()
        
        return jsonify({'message': 'Product updated successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'True').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)
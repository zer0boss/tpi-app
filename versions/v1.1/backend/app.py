from flask import Flask, jsonify, request
from flask_cors import CORS
import pymysql
import json
from datetime import datetime, date
from decimal import Decimal

app = Flask(__name__)
CORS(app)

# 数据库配置
DB_CONFIG = {
    'host': '192.168.1.7',
    'port': 3306,
    'user': 'root',
    'password': 'zhongbo8',
    'database': 'TPI',
    'charset': 'utf8mb4',
    'cursorclass': pymysql.cursors.DictCursor
}

def get_db_connection():
    return pymysql.connect(**DB_CONFIG)

@app.route('/api/products', methods=['GET'])
def get_products():
    """获取产品列表"""
    try:
        page = int(request.args.get('page', 1))
        limit = int(request.args.get('limit', 20))
        search = request.args.get('search', '')
        sort_by = request.args.get('sort_by', 'product_name')
        
        offset = (page - 1) * limit
        
        connection = get_db_connection()
        cursor = connection.cursor()
        
        # 基础查询
        base_query = """
            SELECT id, product_id, product_name, product_img, current_price, 
                   guide_price, trade_price, bili, type, label, created_at, updated_at
            FROM products
        """
        
        where_clause = ""
        params = []
        
        if search:
            where_clause = " WHERE product_name LIKE %s"
            params.append(f"%{search}%")
        
        # 排序
        order_clause = f" ORDER BY {sort_by} ASC"
        if sort_by == 'current_price':
            order_clause = " ORDER BY current_price DESC"
        elif sort_by == 'guide_price':
            order_clause = " ORDER BY guide_price DESC"
        elif sort_by == 'bili':
            order_clause = " ORDER BY bili DESC"
        
        # 分页
        limit_clause = " LIMIT %s OFFSET %s"
        params.extend([limit, offset])
        
        # 执行查询
        query = base_query + where_clause + order_clause + limit_clause
        cursor.execute(query, params)
        products = cursor.fetchall()
        
        # 获取总数
        count_query = "SELECT COUNT(*) as count FROM products"
        if search:
            count_query += " WHERE product_name LIKE %s"
            cursor.execute(count_query, (f"%{search}%",))
        else:
            cursor.execute(count_query)
        
        total = cursor.fetchone()['count']
        
        cursor.close()
        connection.close()
        
        # 序列化数据
        def serialize_datetime(obj):
            if isinstance(obj, (datetime, date)):
                return obj.isoformat()
            elif isinstance(obj, Decimal):
                return float(obj)
            return obj
        
        import json
        return json.dumps({
            'products': products,
            'total': total,
            'page': page,
            'limit': limit
        }, default=serialize_datetime, ensure_ascii=False), 200, {'Content-Type': 'application/json'}
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/products/<product_id>/price-history', methods=['GET'])
def get_price_history(product_id):
    """获取产品价格历史"""
    try:
        days = int(request.args.get('days', 1095))  # 默认为3年(1095天)
        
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
        
        cursor.close()
        connection.close()
        
        def serialize_datetime(obj):
            if isinstance(obj, (datetime, date)):
                return obj.isoformat()
            elif isinstance(obj, Decimal):
                return float(obj)
            return obj
        
        import json
        return json.dumps({'history': history}, default=serialize_datetime, ensure_ascii=False), 200, {'Content-Type': 'application/json'}
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    """获取仪表盘数据"""
    try:
        connection = get_db_connection()
        cursor = connection.cursor()
        
        # 产品总数
        cursor.execute("SELECT COUNT(*) as total_products FROM products")
        total_products = cursor.fetchone()['total_products']
        
        # 倒挂品规数（市场价低于批发价的产品数）
        cursor.execute("SELECT COUNT(*) as inverted_products FROM products WHERE current_price < guide_price")
        inverted_products = cursor.fetchone()['inverted_products']
        
        # 最近价格变化
        cursor.execute("""
            SELECT p.product_name, p.current_price, p.bili, p.updated_at
            FROM products p
            ORDER BY p.updated_at DESC
            LIMIT 5
        """)
        recent_changes = cursor.fetchall()
        
        cursor.close()
        connection.close()
        
        def serialize_datetime(obj):
            if isinstance(obj, (datetime, date)):
                return obj.isoformat()
            elif isinstance(obj, Decimal):
                return float(obj)
            return obj
        
        import json
        return json.dumps({
            'total_products': total_products,
            'inverted_products': inverted_products,
            'recent_changes': recent_changes
        }, default=serialize_datetime, ensure_ascii=False), 200, {'Content-Type': 'application/json'}
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
#!/usr/bin/env python3
import pymysql
import json
from datetime import datetime, date
from decimal import Decimal

# 数据库配置
DB_CONFIG = {
    'host': '192.168.1.7',
    'port': 3306,
    'user': 'root',
    'password': 'zhongbo8',
    'database': 'TPI',
    'charset': 'utf8mb4'
}

def check_database_structure():
    """查询数据库结构"""
    try:
        connection = pymysql.connect(**DB_CONFIG)
        cursor = connection.cursor()
        
        # 获取所有表，排除问题视图
        cursor.execute("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'")
        tables = cursor.fetchall()
        
        structure = {}
        
        for table_info in tables:
            table_name = table_info[0]
            # 获取表结构
            cursor.execute(f"DESCRIBE {table_name}")
            columns = cursor.fetchall()
            
            # 获取表数据量
            cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
            count = cursor.fetchone()[0]
            
            # 获取前5条数据样本
            cursor.execute(f"SELECT * FROM {table_name} LIMIT 5")
            sample_data = cursor.fetchall()
            
            def serialize_datetime(obj):
                if isinstance(obj, (datetime, date)):
                    return obj.isoformat()
                raise TypeError

            # 序列化样本数据
            serialized_samples = []
            for row in sample_data:
                serialized_row = []
                for item in row:
                    if isinstance(item, (datetime, date)):
                        serialized_row.append(item.isoformat())
                    elif isinstance(item, Decimal):
                        serialized_row.append(float(item))
                    else:
                        serialized_row.append(item)
                serialized_samples.append(serialized_row)

            structure[table_name] = {
                'columns': [col[0] for col in cursor.description],
                'fields': [
                    {
                        'name': col[0],
                        'type': str(col[1]),
                        'null': col[2],
                        'key': col[3],
                        'default': str(col[4]) if col[4] is not None else None,
                        'extra': col[5]
                    } for col in columns
                ],
                'count': count,
                'sample_data': serialized_samples
            }
        
        cursor.close()
        connection.close()
        
        return structure
        
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    structure = check_database_structure()
    print(json.dumps(structure, ensure_ascii=False, indent=2))
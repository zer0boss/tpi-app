#!/bin/bash
# TPI版本备份脚本
# 用法: ./backup_version.sh vX.Y "版本描述"

VERSION=$1
DESCRIPTION=$2

if [ -z "$VERSION" ]; then
    echo "用法: ./backup_version.sh vX.Y \"版本描述\""
    echo "示例: ./backup_version.sh v1.3 \"新增用户管理功能\""
    exit 1
fi

if [ -z "$DESCRIPTION" ]; then
    DESCRIPTION="版本更新"
fi

echo "开始备份版本: $VERSION"
cd /k/vscode/TPI

# 检查版本是否已存在
if [ -d "versions/$VERSION" ]; then
    echo "警告: 版本 $VERSION 已存在"
    read -p "是否覆盖? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "备份取消"
        exit 1
    fi
    rm -rf "versions/$VERSION"
fi

# 创建版本目录
mkdir -p "versions/$VERSION"

# 复制核心目录
echo "正在复制文件..."
for dir in frontend backend config models; do
    if [ -d "$dir" ]; then
        cp -r "$dir" "versions/$VERSION/"
        echo "已复制: $dir"
    else
        echo "跳过不存在的目录: $dir"
    fi
done

# 复制文档文件
cp *.md "versions/$VERSION/" 2>/dev/null || true
echo "已复制: 文档文件"

# 创建版本信息文件
cat > "versions/$VERSION/VERSION_INFO.md" << EOF
# TPI $VERSION

## 版本描述
$DESCRIPTION

## 创建时间
$(date '+%Y-%m-%d %H:%M:%S')

## 文件结构
- frontend/ - 前端文件
- backend/ - 后端Python代码  
- config/ - 配置文件
- models/ - 数据模型

## 主要更新
[请在此处填写具体的更新内容]

## 技术栈
- 前端: HTML5, CSS3, JavaScript (ES6+)
- 后端: Python Flask
- 数据库: MySQL

## 备份统计
- 备份大小: $(du -sh "versions/$VERSION" | cut -f1)
- 文件数量: $(find "versions/$VERSION" -type f | wc -l)
EOF

echo ""
echo "✅ 版本 $VERSION 备份完成"
echo "📍 备份位置: versions/$VERSION"
echo "📊 备份大小: $(du -sh "versions/$VERSION" | cut -f1)"
echo "📁 文件数量: $(find "versions/$VERSION" -type f | wc -l)"
echo ""
echo "备份内容:"
ls -la "versions/$VERSION/"
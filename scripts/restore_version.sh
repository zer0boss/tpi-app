#!/bin/bash
# TPI版本恢复脚本
# 用法: ./restore_version.sh vX.Y

VERSION=$1

if [ -z "$VERSION" ]; then
    echo "用法: ./restore_version.sh vX.Y"
    echo "可用版本:"
    ls -1 /k/vscode/TPI/versions/ 2>/dev/null || echo "  无可用版本"
    exit 1
fi

cd /k/vscode/TPI

# 检查版本是否存在
if [ ! -d "versions/$VERSION" ]; then
    echo "❌ 错误: 版本 $VERSION 不存在"
    echo "可用版本:"
    ls -1 versions/ 2>/dev/null || echo "  无可用版本"
    exit 1
fi

echo "准备恢复到版本: $VERSION"
echo "当前工作目录将被备份到: versions/backup_$(date +%Y%m%d_%H%M%S)"
echo ""

# 显示版本信息
if [ -f "versions/$VERSION/VERSION_INFO.md" ]; then
    echo "版本信息:"
    head -10 "versions/$VERSION/VERSION_INFO.md"
    echo "..."
    echo ""
fi

read -p "确认恢复? (y/N): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "恢复取消"
    exit 1
fi

# 备份当前版本
BACKUP_DIR="versions/backup_$(date +%Y%m%d_%H%M%S)"
echo "正在创建当前版本备份..."
mkdir -p "$BACKUP_DIR"

for dir in frontend backend config models; do
    if [ -d "$dir" ]; then
        cp -r "$dir" "$BACKUP_DIR/"
        echo "已备份: $dir"
    fi
done
cp *.md "$BACKUP_DIR/" 2>/dev/null || true

# 恢复指定版本
echo ""
echo "正在恢复版本 $VERSION..."

for dir in frontend backend config models; do
    if [ -d "versions/$VERSION/$dir" ]; then
        rm -rf "$dir"
        cp -r "versions/$VERSION/$dir" .
        echo "已恢复: $dir"
    fi
done

echo ""
echo "✅ 版本 $VERSION 恢复完成"
echo "📍 当前版本备份: $BACKUP_DIR"
echo ""
echo "恢复的内容:"
ls -la
#!/bin/bash
# TPI版本清理脚本
# 用法: ./cleanup_versions.sh [保留数量]

KEEP_COUNT=${1:-5}  # 默认保留5个版本

cd /k/vscode/TPI

if [ ! -d "versions" ]; then
    echo "❌ 版本目录不存在"
    exit 1
fi

echo "🗂️  TPI 版本清理工具"
echo "================================"

# 计算当前版本数量
current_count=$(ls -1 versions/ 2>/dev/null | wc -l)
echo "当前版本数量: $current_count"
echo "计划保留数量: $KEEP_COUNT"

if [ $current_count -le $KEEP_COUNT ]; then
    echo "✅ 版本数量未超过限制，无需清理"
    exit 0
fi

delete_count=$((current_count - KEEP_COUNT))
echo "将删除 $delete_count 个旧版本"
echo ""

# 列出将要删除的版本（按时间排序，删除最旧的）
echo "将要删除的版本:"
versions_to_delete=$(ls -1t versions/ | tail -n $delete_count)

for version in $versions_to_delete; do
    if [ -d "versions/$version" ]; then
        size=$(du -sh "versions/$version" 2>/dev/null | cut -f1)
        echo "  📦 $version (大小: $size)"
    fi
done

echo ""
read -p "确认删除以上版本? (y/N): " -n 1 -r
echo

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "清理取消"
    exit 1
fi

# 执行删除
echo "正在清理旧版本..."
for version in $versions_to_delete; do
    if [ -d "versions/$version" ]; then
        rm -rf "versions/$version"
        echo "已删除: $version"
    fi
done

echo ""
echo "✅ 清理完成"
echo "剩余版本数: $(ls -1 versions/ 2>/dev/null | wc -l)"
echo "节省空间: 请使用 'df -h' 查看"

# 显示剩余版本
echo ""
echo "保留的版本:"
ls -1t versions/ 2>/dev/null | head -n $KEEP_COUNT
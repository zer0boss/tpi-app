#!/bin/bash
# TPI版本列表脚本
# 用法: ./list_versions.sh

cd /k/vscode/TPI

if [ ! -d "versions" ]; then
    echo "❌ 版本目录不存在"
    exit 1
fi

echo "🗂️  TPI 版本列表"
echo "================================"

if [ -z "$(ls -A versions/ 2>/dev/null)" ]; then
    echo "暂无版本备份"
    exit 0
fi

# 按时间排序显示版本
for version_dir in $(ls -1t versions/); do
    if [ -d "versions/$version_dir" ]; then
        echo ""
        echo "📦 版本: $version_dir"
        
        # 显示创建时间
        if [ -f "versions/$version_dir/VERSION_INFO.md" ]; then
            create_time=$(grep "创建时间" "versions/$version_dir/VERSION_INFO.md" | head -1 | cut -d' ' -f2-)
            if [ ! -z "$create_time" ]; then
                echo "   🕒 创建时间: $create_time"
            fi
            
            # 显示版本描述
            description=$(grep -A1 "版本描述\|版本特性" "versions/$version_dir/VERSION_INFO.md" | tail -1 | sed 's/^- //')
            if [ ! -z "$description" ] && [ "$description" != "版本描述" ] && [ "$description" != "版本特性" ]; then
                echo "   📝 描述: $description"
            fi
        fi
        
        # 显示大小和文件数量
        size=$(du -sh "versions/$version_dir" 2>/dev/null | cut -f1)
        files=$(find "versions/$version_dir" -type f 2>/dev/null | wc -l)
        echo "   📊 大小: $size, 文件数: $files"
        
        # 显示包含的目录
        dirs=$(ls -1 "versions/$version_dir" 2>/dev/null | grep -v "\.md$" | tr '\n' ' ')
        if [ ! -z "$dirs" ]; then
            echo "   📁 包含: $dirs"
        fi
    fi
done

echo ""
echo "================================"
echo "总版本数: $(ls -1 versions/ 2>/dev/null | wc -l)"
echo "占用空间: $(du -sh versions/ 2>/dev/null | cut -f1)"
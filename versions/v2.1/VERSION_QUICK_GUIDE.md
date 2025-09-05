# TPI 版本管理快速指南

本指南提供TPI项目版本管理的快速操作说明。

## 🚀 快速开始

### 1. 创建版本备份
```bash
# 基本备份
./scripts/backup_version.sh v1.3

# 带描述的备份  
./scripts/backup_version.sh v1.3 "新增用户管理功能"
```

### 2. 查看版本列表
```bash
./scripts/list_versions.sh
```

### 3. 恢复到指定版本
```bash
./scripts/restore_version.sh v1.2
```

### 4. 清理旧版本
```bash
# 保留最新5个版本
./scripts/cleanup_versions.sh

# 保留最新3个版本
./scripts/cleanup_versions.sh 3
```

## 📁 文件结构
```
TPI/
├── VERSION_MANAGEMENT.md          # 详细技术文档
├── VERSION_QUICK_GUIDE.md         # 本快速指南
├── scripts/                      # 版本管理脚本
│   ├── backup_version.sh         # 版本备份
│   ├── restore_version.sh        # 版本恢复
│   ├── list_versions.sh          # 版本列表
│   └── cleanup_versions.sh       # 版本清理
└── versions/                     # 版本存储目录
    ├── v1.1/                    # 版本1.1
    ├── v1.2/                    # 版本1.2
    └── ...
```

## ⚡ 常用命令别名

建议在 `~/.bashrc` 中添加以下别名：

```bash
# TPI版本管理别名
alias tpi-backup='cd /k/vscode/TPI && ./scripts/backup_version.sh'
alias tpi-list='cd /k/vscode/TPI && ./scripts/list_versions.sh'  
alias tpi-restore='cd /k/vscode/TPI && ./scripts/restore_version.sh'
alias tpi-clean='cd /k/vscode/TPI && ./scripts/cleanup_versions.sh'
```

使用别名后可以直接：
```bash
tpi-backup v1.4 "新增API接口"
tpi-list
tpi-restore v1.2
tpi-clean 5
```

## 📋 版本命名规范

- **v1.0** - 项目初始版本
- **v1.1** - 次要功能更新
- **v1.2** - 功能增强版本
- **v2.0** - 重大架构升级

## 🛡️ 最佳实践

1. **备份时机**
   - 重要功能完成后立即备份
   - 发布到生产环境前备份
   - 进行重大修改前备份

2. **版本描述**
   - 使用简洁明确的描述
   - 突出主要功能变化
   - 记录重要技术变更

3. **定期维护**
   - 每月检查版本数量
   - 清理过期的临时版本
   - 保留重要里程碑版本

## 🆘 故障恢复

如果当前版本出现问题：

1. **快速回退**
   ```bash
   tpi-restore v1.2
   ```

2. **比较版本差异**
   ```bash
   diff -r versions/v1.1/frontend/ versions/v1.2/frontend/
   ```

3. **恢复特定文件**
   ```bash
   cp versions/v1.2/frontend/app.js frontend/
   ```

---

📖 详细文档请查看: `VERSION_MANAGEMENT.md`
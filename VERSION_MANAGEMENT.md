# TPI 版本管理标准

## 1. 版本管理概述

本文档定义了TPI (Tobacco Price Intelligence) 项目的版本管理标准和操作流程，确保项目版本的有序管理和可追溯性。

## 2. 版本命名规范

### 2.1 版本号格式
- **格式**: `vX.Y`
- **X**: 主版本号（重大功能更新、架构变更）
- **Y**: 次版本号（新功能、优化、修复）

### 2.2 版本号示例
```
v1.0 - 项目初始版本
v1.1 - 首次功能优化版本
v1.2 - 动态背景系统版本
v2.0 - 重大架构升级版本
v2.1 - 筛选功能增强版本
```

## 3. 目录结构标准

### 3.1 版本存储结构
```
TPI/
├── versions/                    # 版本备份目录
│   ├── v1.0/                   # 版本1.0备份
│   ├── v1.1/                   # 版本1.1备份
│   ├── v1.2/                   # 版本1.2备份
│   ├── v2.1/                   # 版本2.1备份
│   └── ...                     # 其他版本
├── frontend/                   # 当前工作版本-前端
├── backend/                    # 当前工作版本-后端
├── config/                     # 当前工作版本-配置
├── models/                     # 当前工作版本-模型
└── [其他当前文件]
```

### 3.2 版本目录内容
每个版本目录必须包含：
```
versions/vX.Y/
├── frontend/                   # 前端完整代码
├── backend/                    # 后端完整代码
├── config/                     # 配置文件
├── models/                     # 数据模型
├── VERSION_INFO.md             # 版本信息文档
└── [项目根目录的.md文件]      # 项目文档
```

版本v2.1目录内容：
```
versions/v2.1/
├── frontend/                   # 前端React代码
│   ├── public/                # 静态资源
│   └── src/                   # 源代码
├── backend/                    # 后端Python代码
│   ├── app.py                 # 主应用文件
│   ├── models/                # 数据模型
│   └── routes/                # 路由定义
├── config/                     # 配置文件
├── models/                     # 数据模型
├── VERSION_INFO.md             # 版本信息文档
└── [项目根目录的.md文件]      # 项目文档
```

## 4. 版本备份操作流程

### 4.1 标准备份命令
```bash
# 1. 进入项目根目录
cd /k/vscode/TPI

# 2. 创建版本目录
mkdir -p versions/vX.Y

# 3. 复制核心文件夹
cp -r frontend/ versions/vX.Y/
cp -r backend/ versions/vX.Y/
cp -r config/ versions/vX.Y/
cp -r models/ versions/vX.Y/

# 4. 复制文档文件
cp *.md versions/vX.Y/ 2>/dev/null || true

# 5. 创建版本信息文件
echo "[版本信息内容]" > versions/vX.Y/VERSION_INFO.md
```

### 4.2 自动化备份脚本模板
```bash
#!/bin/bash
# 版本备份脚本

VERSION=$1
if [ -z "$VERSION" ]; then
    echo "用法: ./backup_version.sh vX.Y"
    exit 1
fi

cd /k/vscode/TPI
mkdir -p versions/$VERSION

# 复制核心目录
for dir in frontend backend config models; do
    if [ -d "$dir" ]; then
        cp -r "$dir" versions/$VERSION/
        echo "已复制: $dir"
    fi
done

# 复制文档文件
cp *.md versions/$VERSION/ 2>/dev/null || true

# 创建版本信息
cat > versions/$VERSION/VERSION_INFO.md << EOF
# TPI $VERSION

## 创建时间
$(date '+%Y-%m-%d %H:%M:%S')

## 版本特性
[在此填写版本特性]

## 主要更新
[在此填写主要更新内容]

## 文件结构
- frontend/ - 前端文件
- backend/ - 后端代码
- config/ - 配置文件
- models/ - 数据模型
EOF

echo "版本 $VERSION 备份完成"
ls -la versions/$VERSION/
```

## 5. VERSION_INFO.md 标准格式

### 5.1 必需字段
```markdown
# TPI Version X.Y

## 版本特性
- [功能特性1]
- [功能特性2]
- ...

## 创建时间
YYYY-MM-DD HH:MM:SS

## 文件结构
- frontend/ - 前端文件描述
- backend/ - 后端代码描述
- config/ - 配置文件描述
- models/ - 数据模型描述

## 主要更新
- [更新内容1]
- [更新内容2]
- ...

## 技术栈
[版本使用的技术栈信息]

## 依赖变更
[如有依赖变更，在此记录]

## 已知问题
[如有已知问题，在此记录]
```

### 5.2 版本信息示例
```markdown
# TPI Version 1.2

## 版本特性
- 集成了动态背景动画系统
- 新增背景动画控制开关
- 优化了主页面视觉效果
- 添加了多种动画效果（波浪、闪烁、脉冲）
- 支持用户自定义动画开关设置

## 创建时间
2025-09-02 23:43:48

## 文件结构
- frontend/ - 前端文件（包含动态背景系统）
- backend/ - 后端Python代码
- config/ - 配置文件
- models/ - 数据模型

## 主要更新
- background-boxes.js - 背景动画核心组件
- background-boxes.css - 动画样式文件
- background-boxes-demo.html - 演示页面
- app.js - 集成动画控制逻辑
- styles.css - 增强样式支持

## 技术栈
- 前端: HTML5, CSS3, JavaScript (ES6+)
- 后端: Python Flask
- 数据库: MySQL
- 动画: 纯CSS + JavaScript
```

```markdown
# TPI Version 2.1

## 版本特性
- 添加是否经销筛选功能
- 优化产品数量显示（显示完整数字而非99+）
- 完善产品筛选逻辑
- 优化筛选条件变化时的数据加载机制

## 创建时间
2025-09-04 22:50:00

## 文件结构
- frontend/ - 前端React代码
- backend/ - 后端Python代码
- config/ - 配置文件
- models/ - 数据模型

## 主要更新
- Dashboard/index.tsx - 添加是否经销筛选下拉框
- ProductList.tsx - 修改Badge组件显示完整数字
- productService.ts - 更新产品服务以支持后端筛选参数传递

## 技术栈
- 前端: React, TypeScript, Ant Design, Styled Components
- 后端: Python Flask
- 数据库: MySQL
- 图表: AntV G2

## 依赖变更
- 增加了对产品经销状态筛选的支持

## 6. 版本管理最佳实践

### 6.1 备份时机
1. **重大功能完成后** - 新功能开发完成并测试通过
2. **发布前备份** - 正式发布到生产环境前
3. **架构变更前** - 进行重大架构调整前
4. **定期备份** - 每周或每月定期备份当前稳定版本
5. **筛选功能增强后** - 如版本2.1中添加的经销状态筛选功能

### 6.2 版本记录要求
1. **详细的变更日志** - 记录所有重要变更
2. **功能测试报告** - 确保功能正常工作
3. **性能指标** - 记录关键性能数据
4. **兼容性说明** - 记录版本间的兼容性

### 6.3 版本清理策略
1. **保留策略** - 保留最近5个版本
2. **归档策略** - 重要里程碑版本永久保留
3. **清理命令**:
```bash
# 列出所有版本（按时间排序）
ls -la versions/ | sort

# 删除旧版本（谨慎操作）
rm -rf versions/v1.0
```

## 7. 版本恢复操作

### 7.1 回退到指定版本
```bash
# 1. 备份当前版本
mkdir -p versions/backup_$(date +%Y%m%d_%H%M%S)
cp -r frontend backend config models versions/backup_$(date +%Y%m%d_%H%M%S)/

# 2. 恢复指定版本
VERSION=v1.1
cp -r versions/$VERSION/frontend/* frontend/
cp -r versions/$VERSION/backend/* backend/
cp -r versions/$VERSION/config/* config/
cp -r versions/$VERSION/models/* models/

echo "已恢复到版本: $VERSION"
```

### 7.2 版本比较
```bash
# 比较两个版本的差异
diff -r versions/v1.1/ versions/v1.2/

# 比较特定文件
diff versions/v1.1/frontend/app.js versions/v1.2/frontend/app.js
```

## 8. 版本管理工具推荐

### 8.1 命令行别名设置
在 `~/.bashrc` 或 `~/.zshrc` 中添加：
```bash
alias tpi-backup='cd /k/vscode/TPI && ./scripts/backup_version.sh'
alias tpi-list='ls -la /k/vscode/TPI/versions/'
alias tpi-restore='cd /k/vscode/TPI && ./scripts/restore_version.sh'
alias tpi-backup-v2.1='cd /k/vscode/TPI && ./scripts/backup_version.sh v2.1 "筛选功能增强版本"'
```

### 8.2 版本管理脚本目录
建议创建 `scripts/` 目录存放版本管理脚本：
```
TPI/
├── scripts/
│   ├── backup_version.sh      # 版本备份脚本
│   ├── restore_version.sh     # 版本恢复脚本
│   ├── list_versions.sh       # 版本列表脚本
│   └── cleanup_versions.sh    # 版本清理脚本
└── ...
```

## 9. 注意事项

### 9.1 安全注意事项
1. **敏感信息** - 备份前确保移除敏感配置信息
2. **权限管理** - 设置适当的目录访问权限
3. **磁盘空间** - 定期检查备份占用的磁盘空间

### 9.2 团队协作
1. **统一标准** - 团队成员必须遵循相同的版本管理标准
2. **版本通知** - 新版本创建后及时通知团队成员
3. **文档同步** - 确保版本文档与代码同步更新

### 9.3 故障恢复
1. **多重备份** - 重要版本保存多份备份
2. **异地备份** - 考虑云端或其他位置的备份
3. **恢复测试** - 定期测试版本恢复流程

---

**文档版本**: 1.1  
**创建时间**: 2025-09-02  
**维护人员**: TPI开发团队  
**更新时间**: 2025-09-04  
**更新频率**: 根据实际需要更新
# TPI项目管理文档

## 1. GitHub仓库信息

### 仓库地址
https://github.com/zer0boss/tpi-app.git

### 仓库名称
tpi-app

### 仓库描述
Tobacco Price Intelligence Application

### 访问权限
私有仓库（根据实际设置调整）

## 2. 部署相关信息

### 应用目录
```bash
/var/www/tpi
```

### 克隆命令
```bash
git clone https://github.com/zer0boss/tpi-app.git /var/www/tpi
```

### 进入目录
```bash
cd /var/www/tpi
```

## 3. 项目结构

（此处可根据实际项目结构进行更新）

## 4. 部署步骤

参考 `K:\vscode\TPI\deployment\ubuntu24\DEPLOYMENT_GUIDE.md` 文件中的详细步骤。

## 5. 版本控制

### 初始化本地仓库
```bash
cd /path/to/your/local/tpi/project
git init
git add .
git commit -m "Initial commit"
```

### 连接远程仓库
```bash
git remote add origin https://github.com/zer0boss/tpi-app.git
```

### 推送到GitHub
```bash
# 首次推送并设置上游分支
git push -u origin main

# 如果遇到分支名称问题，可能需要：
# 查看当前分支
git branch

# 如果当前分支是master，重命名为main
git branch -m master main

# 然后推送
git push -u origin main
```

### GitHub个人访问令牌使用
当执行git操作时，系统会提示输入用户名和密码：
- 用户名：您的GitHub用户名
- 密码：您的个人访问令牌（PAT）

### 缓存凭证（推荐）
```bash
# 缓存凭证1小时
git config --global credential.helper cache

# 或者永久存储（不推荐在共享计算机上使用）
git config --global credential.helper store
```

## 6. 团队协作

（此处可添加团队成员信息、权限管理等）

## 7. 备份策略

（此处可添加备份计划和策略）

## 8. 维护计划

（此处可添加定期维护任务）
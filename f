[33mcommit 82e70a473709717bc0b8a034050e22e8c1fe378e[m[33m ([m[1;36mHEAD -> [m[1;32mmain[m[33m)[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 09:06:59 2025 +0800

    Auto commit before update 09/08/2025 09:06:58

[33mcommit 94e097d21c02fb5753c89de96b446b40ef50f111[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 09:00:12 2025 +0800

    Auto commit before update 09/08/2025 09:00:11

[33mcommit b93a38a98f1a50d1a0d3288def384aa07880619d[m[33m ([m[1;31morigin/main[m[33m)[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 08:44:28 2025 +0800

    Auto commit before update 09/08/2025 08:44:28

[33mcommit 23cd615d9ea41e29fca066a74032de6896e92d46[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 08:22:44 2025 +0800

    Auto commit before update 09/08/2025 08:22:44

[33mcommit c26f3c3531820357b7c69a5bd424a5c805af3b9c[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 04:12:00 2025 +0800

    更新一键部署脚本支持从Git克隆代码开始部署
    
    - 更新deploy.sh脚本添加参数解析和Git克隆功能
    - 支持自定义Git仓库URL、分支和安装目录
    - 更新部署指南添加从零开始部署的说明
    - 添加命令行参数帮助信息
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit 49c48894ce89896f2420460430a6f8a11463351c[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 04:06:20 2025 +0800

    添加Ubuntu一键部署脚本和完整部署指南
    
    - 创建完整的项目一键部署脚本(deploy.sh)
    - 脚本包含系统依赖安装、数据库配置、前后端部署、Nginx配置等
    - 更新部署指南添加一键部署说明和详细使用方法
    - 添加系统服务管理命令和故障排除指南
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit b4db19653573927590fe097ca94a98801130e512[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 04:02:34 2025 +0800

    解决部署环境ENOENT错误并添加部署脚本
    
    - 改进simple-server.js添加构建检查和更好的错误处理
    - 创建部署脚本(deploy.sh和deploy.bat)自动化构建和部署过程
    - 更新部署指南添加常见问题排查和解决方案
    - 添加/build-check端点用于诊断构建状态
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit b5d0c3cfa0c420738c1fe87a2332ae82ba57610a[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 04:01:32 2025 +0800

    修复部署环境下的控制台错误
    
    - 更新API服务配置以更好地处理生产环境
    - 添加生产环境环境变量配置文件
    - 改进simple-server.js静态文件服务和错误处理
    - 更新部署指南添加环境变量配置说明
    - 修复getUserMedia和404 Not Found错误
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit f6615344b775efe187c0b4955dc9a60a597e78e8[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 03:51:33 2025 +0800

    修复前端服务器启动问题并添加部署脚本
    
    - 更新package.json脚本配置，添加备用启动命令
    - 创建简单服务器脚本(simple-server.js)作为nodemon的替代方案
    - 添加Windows批处理启动脚本(start-frontend.bat)
    - 添加Linux/macOS启动脚本(start-frontend.sh)
    - 更新部署指南添加服务器启动说明
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit 0d1a5c93035a27f2ebb86da68d5ebc23950b5475[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 03:42:55 2025 +0800

    配置网络访问和部署指南
    
    - 配置Vite开发服务器支持局域网访问 (host: '0.0.0.0')
    - 添加环境变量配置支持不同部署环境
    - 更新API服务配置以支持跨网络访问
    - 创建部署指南文档 (DEPLOYMENT_GUIDE.md)
    - 添加前端环境变量配置文件 (.env)
    - 添加生产环境服务器脚本 (server.js)
    - 更新README文档说明网络访问配置
    - 更新版本信息文件添加网络访问配置说明
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit fba7e37ee0ab324ed40ae84f085999b71175dc8c[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 03:29:55 2025 +0800

    Clean up remaining files and finalize project structure
    
    - Removed obsolete frontend-react files
    - Removed obsolete backend Docker files
    - Updated backend configuration files
    - Updated deployment guide
    - Finalized project structure for version 2.2
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit fdbbeed64f70acdad7c5461980fb42c96e4c1f64[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 03:29:29 2025 +0800

    Add remaining frontend files and documentation
    
    - Added frontend React implementation with TypeScript
    - Added frontend configuration files (package.json, tsconfig, etc.)
    - Added frontend components and pages
    - Added frontend services and stores
    - Added frontend styles and assets
    - Added project documentation files
    - Added environment configuration files
    - Added deployment guides and management documents
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit bfedc8bbc8e9f85c28c10f0d314e205e1e3fd915[m
Author: 你的名字 <你的邮箱>
Date:   Mon Sep 8 03:29:15 2025 +0800

    Update database configuration and initialization scripts
    
    - Added DATABASE_CONFIG.md with complete database configuration documentation
    - Updated config/init.sql with complete table structures and test data
    - Updated version 2.1 and 2.2 with database configuration information
    - Added database user creation and privilege settings
    - Included product and price history table structures
    - Added API logs table for tracking requests
    - Included test data for products and price history
    
    🤖 Generated with [Claude Code](https://claude.ai/code)
    
    Co-Authored-By: Claude <noreply@anthropic.com>

[33mcommit 8de0c0c78735b6bbfa82971188af3bb9e040dd83[m
Author: 你的名字 <你的邮箱>
Date:   Sat Sep 6 04:28:07 2025 +0800

    Initial commit

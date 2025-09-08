# TPI 仓库更新脚本 (PowerShell)
# 作者: TPI Development Team
# 用途: 自动更新TPI项目的Git仓库

param(
    [Parameter(Mandatory=$false)]
    [string]$Branch = "main",
    
    [Parameter(Mandatory=$false)]
    [switch]$Force,
    
    [Parameter(Mandatory=$false)]
    [switch]$Stash
)

function Write-ColorOutput {
    param(
        [string]$Message,
        [string]$Color = "White"
    )
    $originalColor = $Host.UI.RawUI.ForegroundColor
    switch ($Color) {
        "Red" { $Host.UI.RawUI.ForegroundColor = "Red" }
        "Green" { $Host.UI.RawUI.ForegroundColor = "Green" }
        "Yellow" { $Host.UI.RawUI.ForegroundColor = "Yellow" }
        "Blue" { $Host.UI.RawUI.ForegroundColor = "Blue" }
        "Cyan" { $Host.UI.RawUI.ForegroundColor = "Cyan" }
        default { $Host.UI.RawUI.ForegroundColor = $Color }
    }
    Write-Output $Message
    $Host.UI.RawUI.ForegroundColor = $originalColor
}

function Confirm-Action {
    param([string]$Message)
    
    if ($Force) {
        return $true
    }
    
    Write-ColorOutput "`n$MESSAGE" -Color Yellow
    $confirmation = Read-Host "确认? (y/N)"
    return $confirmation -match "^[yY]$"
}

# 显示标题
Write-ColorOutput "==================================================" -Color Cyan
Write-ColorOutput "🚀 TPI 仓库更新脚本 (PowerShell)" -Color Cyan
Write-ColorOutput "==================================================" -Color Cyan
Write-Output ""

# 检查是否在Git仓库中
try {
    $gitDir = git rev-parse --git-dir 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-ColorOutput "❌ 错误: 当前目录不是Git仓库" -Color Red
        Write-Output "请先进入TPI项目的根目录再运行此脚本"
        exit 1
    }
    Write-ColorOutput "✅ 检测到Git仓库" -Color Green
} catch {
    Write-ColorOutput "❌ 错误: Git命令不可用" -Color Red
    exit 1
}

# 显示当前分支
$currentBranch = git branch --show-current
Write-Output "当前分支: $currentBranch"

# 获取远程仓库信息
Write-Output ""
Write-Output "获取远程仓库信息..."
git remote -v

# 检查本地更改
Write-Output ""
Write-Output "检查本地更改状态..."
$status = git status --porcelain
if ($status) {
    Write-ColorOutput "⚠️  检测到未提交的更改:" -Color Yellow
    git status --short
    
    if ($Stash) {
        Write-Output "自动暂存更改..."
        git add .
        git stash push -m "Auto stash before update $(Get-Date)"
        $stashed = $true
    } else {
        Write-Output ""
        Write-Output "请选择操作:"
        Write-Output "1. 暂存并提交更改"
        Write-Output "2. 暂存更改 (stash)"
        Write-Output "3. 放弃更改"
        Write-Output "4. 取消更新"
        
        $choice = Read-Host "请选择 (1-4)"
        
        switch ($choice) {
            "1" {
                Write-Output "暂存并提交更改..."
                git add .
                git commit -m "Auto commit before update $(Get-Date)"
            }
            "2" {
                Write-Output "暂存更改..."
                git add .
                git stash push -m "Auto stash before update $(Get-Date)"
                $stashed = $true
            }
            "3" {
                Write-Output "放弃本地更改..."
                git reset --hard HEAD
                git clean -fd
            }
            "4" {
                Write-Output "已取消更新"
                exit 0
            }
            default {
                Write-Output "无效选择，已取消更新"
                exit 0
            }
        }
    }
}

# 获取远程更改
Write-Output ""
Write-Output "🔄 获取远程仓库最新更改..."
git fetch origin
if ($LASTEXITCODE -ne 0) {
    Write-ColorOutput "❌ 获取远程更改失败" -Color Red
    exit 1
}

# 显示状态
Write-Output ""
Write-Output "当前状态:"
git status -sb

# 检查是否有更新
$updateCount = git rev-list HEAD..origin/$Branch --count
if ($updateCount -eq 0) {
    Write-ColorOutput "✅ 本地代码已是最新版本" -Color Green
    
    # 如果之前有暂存的更改，恢复它们
    if ($stashed) {
        Write-Output "恢复之前暂存的更改..."
        git stash pop
    }
    
    exit 0
}

Write-ColorOutput "⚠️  检测到 $updateCount 个新提交" -Color Yellow

# 显示即将更新的更改
Write-Output ""
Write-Output "即将合并的更改:"
git log --oneline HEAD..origin/$Branch

# 确认更新
if (-not $Force) {
    if (-not (Confirm-Action "是否继续更新?")) {
        Write-Output "已取消更新"
        
        # 如果之前有暂存的更改，恢复它们
        if ($stashed) {
            Write-Output "恢复之前暂存的更改..."
            git stash pop
        }
        
        exit 0
    }
}

# 拉取并合并最新更改
Write-Output ""
Write-ColorOutput "🚀 拉取并合并最新更改..." -Color Green
git pull origin $Branch
if ($LASTEXITCODE -ne 0) {
    Write-ColorOutput "❌ 更新失败，请手动解决冲突" -Color Red
    Write-Output "可能需要运行: git stash 保存更改后再更新"
    exit 1
}

Write-ColorOutput "✅ 仓库更新完成!" -Color Green

# 如果之前有暂存的更改，恢复它们
if ($stashed) {
    Write-Output "恢复之前暂存的更改..."
    git stash pop
}

# 显示更新后的状态
Write-Output ""
Write-Output "最新的提交:"
git log --oneline -5

Write-Output ""
Write-ColorOutput "🎉 更新完成!" -Color Green

# 打包项目
Write-Output ""
Write-ColorOutput "📦 开始打包项目..." -Color Cyan
try {
    # 检查是否存在 package.json 文件
    if (Test-Path "package.json") {
        Write-Output "检测到 Node.js 项目，使用 npm 进行打包..."
        npm run build
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ 项目打包成功!" -Color Green
        } else {
            Write-ColorOutput "❌ 项目打包失败!" -Color Red
        }
    }
    # 检查是否存在 requirements.txt 文件 (Python 项目)
    elseif (Test-Path "requirements.txt") {
        Write-Output "检测到 Python 项目..."
        Write-ColorOutput "✅ Python 项目准备就绪!" -Color Green
    }
    # 检查是否存在 .csproj 文件 (C# 项目)
    elseif (Get-ChildItem -Path "." -Filter "*.csproj" -Recurse -ErrorAction SilentlyContinue) {
        Write-Output "检测到 .NET 项目，使用 dotnet 进行打包..."
        dotnet build --configuration Release
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ 项目打包成功!" -Color Green
        } else {
            Write-ColorOutput "❌ 项目打包失败!" -Color Red
        }
    }
    else {
        Write-Output "未检测到标准项目类型，跳过打包步骤..."
    }
} catch {
    Write-ColorOutput "⚠️  打包过程中出现异常: $($_.Exception.Message)" -Color Yellow
}

# 推送更改到远程仓库
Write-Output ""
Write-ColorOutput "🚀 推送更改到远程仓库..." -Color Cyan
try {
    # 检查是否有未提交的更改
    $status = git status --porcelain
    if ($status) {
        Write-Output "检测到未提交的更改，自动提交..."
        git add .
        git commit -m "Auto commit after build $(Get-Date)"
        if ($LASTEXITCODE -eq 0) {
            Write-ColorOutput "✅ 更改已提交到本地仓库" -Color Green
        } else {
            Write-ColorOutput "❌ 提交失败!" -Color Red
        }
    }
    
    # 推送到远程仓库
    git push origin $Branch
    if ($LASTEXITCODE -eq 0) {
        Write-ColorOutput "✅ 更改已推送到远程仓库!" -Color Green
    } else {
        Write-ColorOutput "❌ 推送失败!" -Color Red
    }
} catch {
    Write-ColorOutput "⚠️  推送过程中出现异常: $($_.Exception.Message)" -Color Yellow
}

Write-Output ""
Write-ColorOutput "🏁 所有操作已完成!" -Color Green
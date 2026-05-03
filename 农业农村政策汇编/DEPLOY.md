# 农业农村政策汇编 - 部署指南

## 🚀 快速开始

### 方式一：使用自动部署脚本（推荐）

```bash
cd "C:\Users\16492\Desktop\农业农村政策汇编"
npm install
node deploy.js
```

按提示选择部署平台：
1. Cloudflare Pages（推荐，免费且快速）
2. Vercel（推荐，免费且快速）
3. GitHub Pages（免费，需要 GitHub 账号）
4. 全部部署

### 方式二：手动部署

#### Cloudflare Pages（推荐）

```bash
# 1. 安装 Wrangler
npm install -g wrangler

# 2. 登录 Cloudflare
wrangler login

# 3. 部署项目
npx wrangler pages deploy .
```

**免费域名**: `agricultural-policy-assembly.pages.dev`

#### Vercel

```bash
# 1. 安装 Vercel CLI
npm install -g vercel

# 2. 登录 Vercel
vercel login

# 3. 部署项目
vercel --prod
```

**免费域名**: `agricultural-policy-assembly.vercel.app`

#### GitHub Pages

```bash
# 1. 初始化 Git 仓库
git init
git add .
git commit -m "Initial commit"

# 2. 创建 GitHub 仓库
gh repo create agricultural-policy-assembly --public --source=. --remote=origin

# 3. 推送到 GitHub
git branch -M main
git push -u origin main

# 4. 启用 GitHub Pages
# 访问: https://github.com/你的用户名/agricultural-policy-assembly/settings/pages
# 选择: main 分支 / /root 目录
```

**免费域名**: `agricultural-policy-assembly.github.io`

## 自定义域名

### Cloudflare Pages
1. 登录 Cloudflare Dashboard
2. 进入 Pages 项目
3. 点击 "Custom domains"
4. 添加你的域名
5. 按照提示配置 DNS

### Vercel
1. 登录 Vercel Dashboard
2. 进入项目
3. 点击 "Domains"
4. 添加你的域名
5. 按照提示配置 DNS

## 访问链接

部署成功后，你将获得以下免费链接：

- **Cloudflare**: `https://agricultural-policy-assembly.pages.dev`
- **Vercel**: `https://agricultural-policy-assembly.vercel.app`
- **GitHub**: `https://agricultural-policy-assembly.github.io`

## 文件说明

- `deploy.js` - 自动部署脚本
- `package.json` - 项目配置
- `wrangler.toml` - Cloudflare Pages 配置（自动生成）
- `deploy-cloudflare.sh` - Cloudflare 部署脚本（自动生成）
- `deploy-vercel.sh` - Vercel 部署脚本（自动生成）
- `deploy-github.sh` - GitHub Pages 部署脚本（自动生成）

## 故障排除

### 部署失败
1. 检查网络连接
2. 确认账号已登录
3. 查看错误信息

### 域名无法访问
1. 等待 DNS 传播（最多 24 小时）
2. 检查域名配置是否正确
3. 清除浏览器缓存

## 支持

如有问题，请查看各平台的官方文档：
- Cloudflare Pages: https://developers.cloudflare.com/pages/
- Vercel: https://vercel.com/docs
- GitHub Pages: https://docs.github.com/pages

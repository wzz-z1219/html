#!/usr/bin/env node

/**
 * 农业农村政策汇编 - 自动部署脚本
 * 支持部署到 Cloudflare Pages、Vercel、GitHub Pages
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// 配置
const CONFIG = {
    projectName: 'agricultural-policy-assembly',
    sourceDir: path.join(__dirname, '..'),
    deployMethods: ['cloudflare', 'vercel', 'github']
};

// 颜色输出
const COLORS = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
    console.log(`${COLORS[color]}${message}${COLORS.reset}`);
}

function logSection(title) {
    console.log('\n' + '='.repeat(60));
    log(title, 'cyan');
    console.log('='.repeat(60) + '\n');
}

function checkCommand(command) {
    try {
        execSync(command, { stdio: 'ignore' });
        return true;
    } catch {
        return false;
    }
}

function getFreeDomain(platform) {
    const domains = {
        cloudflare: `${CONFIG.projectName}.pages.dev`,
        vercel: `${CONFIG.projectName}.vercel.app`,
        github: `${CONFIG.projectName}.github.io`
    };
    return domains[platform];
}

function deployToCloudflare() {
    logSection('部署到 Cloudflare Pages');

    // 检查是否安装了 Wrangler
    if (!checkCommand('wrangler --version')) {
        log('Wrangler 未安装，正在安装...', 'yellow');
        try {
            execSync('npm install -g wrangler', { stdio: 'inherit' });
        } catch (error) {
            log('Wrangler 安装失败', 'red');
            return null;
        }
    }

    // 检查是否已登录
    try {
        execSync('wrangler whoami', { stdio: 'inherit' });
    } catch {
        log('请先登录 Cloudflare: wrangler login', 'yellow');
        return null;
    }

    // 创建 wrangler.toml 配置
    const wranglerConfig = `
name = "${CONFIG.projectName}"
compatibility_date = "2024-01-01"
pages_build_output_dir = "dist"

[env.production]
compatibility_date = "2024-01-01"
`;

    const wranglerPath = path.join(CONFIG.sourceDir, 'wrangler.toml');
    fs.writeFileSync(wranglerPath, wranglerConfig);

    // 构建项目
    log('构建项目...', 'blue');
    try {
        execSync('npm run build', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
    } catch (error) {
        log('构建失败，请检查项目配置', 'red');
        return null;
    }

    // 部署到 Cloudflare Pages
    log('部署到 Cloudflare Pages...', 'blue');
    try {
        execSync('npx wrangler pages deploy dist', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
        return getFreeDomain('cloudflare');
    } catch (error) {
        log('部署失败，请检查网络连接和权限', 'red');
        return null;
    }
}

function deployToVercel() {
    logSection('部署到 Vercel');

    // 检查是否安装了 Vercel CLI
    if (!checkCommand('vercel --version')) {
        log('Vercel CLI 未安装，正在安装...', 'yellow');
        try {
            execSync('npm install -g vercel', { stdio: 'inherit' });
        } catch (error) {
            log('Vercel CLI 安装失败', 'red');
            return null;
        }
    }

    // 登录 Vercel
    try {
        execSync('vercel login', { stdio: 'inherit' });
    } catch {
        log('请先登录 Vercel: vercel login', 'yellow');
        return null;
    }

    // 部署到 Vercel
    log('部署到 Vercel...', 'blue');
    try {
        execSync('vercel --prod', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
        return getFreeDomain('vercel');
    } catch (error) {
        log('部署失败，请检查网络连接和权限', 'red');
        return null;
    }
}

function deployToGitHub() {
    logSection('部署到 GitHub Pages');

    // 检查是否安装了 gh CLI
    if (!checkCommand('gh --version')) {
        log('GitHub CLI 未安装，正在安装...', 'yellow');
        try {
            execSync('npm install -g @cli/cli', { stdio: 'inherit' });
        } catch (error) {
            log('GitHub CLI 安装失败', 'red');
            return null;
        }
    }

    // 检查是否已登录
    try {
        execSync('gh auth status', { stdio: 'ignore' });
    } catch {
        log('请先登录 GitHub: gh auth login', 'yellow');
        return null;
    }

    // 检查是否已初始化 Git 仓库
    const gitPath = path.join(CONFIG.sourceDir, '.git');
    if (!fs.existsSync(gitPath)) {
        log('初始化 Git 仓库...', 'blue');
        try {
            execSync('git init', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
            execSync('git add .', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
            execSync('git commit -m "Initial commit"', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
        } catch (error) {
            log('Git 初始化失败', 'red');
            return null;
        }
    }

    // 创建 GitHub 仓库
    try {
        execSync(`gh repo create ${CONFIG.projectName} --public --source=. --remote=origin`, {
            cwd: CONFIG.sourceDir,
            stdio: 'inherit'
        });
    } catch {
        log('GitHub 仓库已存在或创建失败', 'yellow');
    }

    // 推送到 GitHub
    log('推送到 GitHub...', 'blue');
    try {
        execSync('git branch -M main', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
        execSync('git push -u origin main', { cwd: CONFIG.sourceDir, stdio: 'inherit' });
        return getFreeDomain('github');
    } catch (error) {
        log('推送失败，请检查网络连接和权限', 'red');
        return null;
    }
}

function generateDeploymentScript(platform, domain) {
    const script = `#!/bin/bash

# 农业农村政策汇编 - ${platform} 部署脚本
# 生成时间: ${new Date().toLocaleString('zh-CN')}
# 访问地址: https://${domain}

echo "========================================"
echo "农业农村政策汇编 - ${platform} 部署"
echo "========================================"
echo ""
echo "访问地址: https://${domain}"
echo ""
echo "========================================"

# 如果需要重新部署，运行:
# ${platform} deploy

echo ""
echo "部署完成！"
`;

    const scriptPath = path.join(CONFIG.sourceDir, `deploy-${platform}.sh`);
    fs.writeFileSync(scriptPath, script, { mode: 0o755 });

    return scriptPath;
}

function main() {
    log('\n🌾 农业农村政策汇编 - 自动部署工具\n', 'green');

    // 检查 Node.js
    if (!checkCommand('node --version')) {
        log('请先安装 Node.js: https://nodejs.org/', 'red');
        process.exit(1);
    }

    // 检查 npm
    if (!checkCommand('npm --version')) {
        log('请先安装 npm', 'red');
        process.exit(1);
    }

    // 询问部署方式
    log('请选择部署平台:', 'blue');
    log('1. Cloudflare Pages (推荐，免费且快速)');
    log('2. Vercel (推荐，免费且快速)');
    log('3. GitHub Pages (免费，需要 GitHub 账号)');
    log('4. 全部部署');

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.question('请输入选项 (1-4): ', (choice) => {
        rl.close();
        const choiceNum = parseInt(choice) || 4;
        console.log('');

        const selectedMethods = [];
        if (choiceNum === 1) selectedMethods.push('cloudflare');
        else if (choiceNum === 2) selectedMethods.push('vercel');
        else if (choiceNum === 3) selectedMethods.push('github');
        else if (choiceNum === 4) selectedMethods.push('cloudflare', 'vercel', 'github');

        const results = {};

        for (const method of selectedMethods) {
            const domain = method === 'cloudflare' ? deployToCloudflare() :
                          method === 'vercel' ? deployToVercel() :
                          deployToGitHub();

            if (domain) {
                results[method] = domain;
                generateDeploymentScript(method, domain);
                log(`✓ ${method} 部署成功: https://${domain}`, 'green');
            }
        }

        // 生成总结
        logSection('部署总结');

        if (Object.keys(results).length > 0) {
            log('部署成功！以下是你的免费域名链接:', 'green');
            console.log('');

            for (const [platform, domain] of Object.entries(results)) {
                log(`${platform}: https://${domain}`, 'cyan');
            }

            console.log('');
            log('部署脚本已生成在项目根目录:', 'yellow');
            for (const platform of Object.keys(results)) {
                log(`  - deploy-${platform}.sh`, 'blue');
            }

            console.log('');
            log('你也可以手动访问以下链接查看:', 'yellow');
            log(`  Cloudflare: https://${results.cloudflare || results.vercel || results.github}.pages.dev`, 'blue');
        } else {
            log('部署失败，请检查错误信息', 'red');
            process.exit(1);
        }
    });
}

// 运行主函数
main();

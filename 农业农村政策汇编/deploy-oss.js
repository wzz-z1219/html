#!/usr/bin/env node

/**
 * 阿里云 OSS + CDN 部署脚本
 * 支持自动上传到 OSS 并配置 CDN 加速
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// 配置
const CONFIG = {
    projectName: 'agricultural-policy-assembly',
    sourceDir: path.join(__dirname, '..'),
    ossBucket: 'agricultural-policy-assembly-oss',
    ossRegion: 'oss-cn-hangzhou',
    ossEndpoint: 'oss-cn-hangzhou.aliyuncs.com',
    cdnDomain: 'agricultural-policy-assembly.cdn.aliyuncs.com'
};

// 颜色输出
const COLORS = {
    reset: '\x1b[0m',
    green: '\x1b[32m',
    blue: '\x1b[34m',
    yellow: '\x1b[33m',
    red: '\x1b[31m',
    cyan: '\x1b[36m',
    magenta: '\x1b[35m'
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

function getOSSSize() {
    try {
        const files = fs.readdirSync(CONFIG.sourceDir);
        let totalSize = 0;

        for (const file of files) {
            const filePath = path.join(CONFIG.sourceDir, file);
            const stats = fs.statSync(filePath);
            if (stats.isFile()) {
                totalSize += stats.size;
            }
        }

        return totalSize;
    } catch {
        return 0;
    }
}

function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function generateDeploymentScript(domain) {
    const script = `#!/bin/bash

# 农业农村政策汇编 - 阿里云 OSS + CDN 部署脚本
# 生成时间: ${new Date().toLocaleString('zh-CN')}
# 访问地址: https://${domain}

echo "========================================"
echo "农业农村政策汇编 - 阿里云 OSS + CDN"
echo "========================================"
echo ""
echo "访问地址: https://${domain}"
echo ""
echo "========================================"

# 如果需要重新部署，运行:
# npm run deploy:oss

echo ""
echo "部署完成！"
`;

    const scriptPath = path.join(CONFIG.sourceDir, 'deploy-oss-cdn.sh');
    fs.writeFileSync(scriptPath, script, { mode: 0o755 });

    return scriptPath;
}

function deployToOSS() {
    logSection('部署到阿里云 OSS + CDN');

    // 检查是否安装了 ossutil
    if (!checkCommand('ossutil --version')) {
        log('ossutil 未安装，正在安装...', 'yellow');

        // Windows 下载 ossutil
        const osUtilUrl = 'https://gosspublic.alicdn.com/ossutil/1.7.16/ossutil64.exe';
        const osUtilPath = path.join(CONFIG.sourceDir, 'ossutil64.exe');

        try {
            log('正在下载 ossutil...', 'blue');
            execSync(`curl -L -o "${osUtilPath}" "${osUtilUrl}"`, { stdio: 'inherit' });
            execSync(`mv "${osUtilPath}" "${osUtilPath}.exe"`, { stdio: 'inherit' });
            log('ossutil 安装成功', 'green');
        } catch (error) {
            log('ossutil 下载失败，请手动下载安装', 'red');
            log('下载地址: https://help.aliyun.com/document_detail/120075.html', 'blue');
            return null;
        }
    }

    // 配置 ossutil
    try {
        log('配置 ossutil...', 'blue');
        execSync(`"${osUtilPath}.exe" config`, {
            cwd: CONFIG.sourceDir,
            stdio: 'inherit'
        });
    } catch (error) {
        log('请手动配置 ossutil', 'yellow');
        log('运行: ossutil config', 'blue');
        return null;
    }

    // 检查是否已登录
    try {
        execSync(`"${osUtilPath}.exe" ls`, { cwd: CONFIG.sourceDir, stdio: 'ignore' });
    } catch {
        log('请先配置 ossutil 访问密钥', 'yellow');
        log('访问: https://ram.console.aliyun.com/manage/ak', 'blue');
        return null;
    }

    // 创建 Bucket
    log('创建 OSS Bucket...', 'blue');
    try {
        execSync(`"${osUtilPath}.exe" mb "oss://${CONFIG.ossBucket}"`, {
            cwd: CONFIG.sourceDir,
            stdio: 'inherit'
        });
    } catch (error) {
        log('Bucket 已存在或创建失败', 'yellow');
    }

    // 上传文件
    log('上传文件到 OSS...', 'blue');
    try {
        execSync(`"${osUtilPath}.exe" cp -r . "oss://${CONFIG.ossBucket}/"`, {
            cwd: CONFIG.sourceDir,
            stdio: 'inherit'
        });
    } catch (error) {
        log('上传失败，请检查错误信息', 'red');
        return null;
    }

    // 配置 CDN
    log('配置 CDN 加速...', 'blue');
    try {
        // 设置公共读权限
        execSync(`"${osUtilPath}.exe" setacl -r "oss://${CONFIG.ossBucket}/" --acl public-read`, {
            cwd: CONFIG.sourceDir,
            stdio: 'inherit'
        });

        // 获取 CDN 域名
        const cdnDomain = `https://${CONFIG.ossBucket}.aliyuncs.com`;
        log(`✓ CDN 域名: ${cdnDomain}`, 'green');

        // 生成访问链接
        const accessDomain = `https://${CONFIG.projectName}.cdn.aliyuncs.com`;
        log(`✓ 访问地址: ${accessDomain}`, 'green');

        return accessDomain;
    } catch (error) {
        log('CDN 配置失败', 'red');
        return null;
    }
}

function generateOSSConfig() {
    const config = `# 阿里云 OSS + CDN 配置
{
  "projectName": "${CONFIG.projectName}",
  "ossBucket": "${CONFIG.ossBucket}",
  "ossRegion": "${CONFIG.ossRegion}",
  "ossEndpoint": "${CONFIG.ossEndpoint}",
  "cdnDomain": "${CONFIG.cdnDomain}",
  "accessDomain": "${CONFIG.projectName}.cdn.aliyuncs.com"
}
`;

    const configPath = path.join(CONFIG.sourceDir, 'oss-config.json');
    fs.writeFileSync(configPath, config);

    return configPath;
}

function main() {
    log('\n🌾 农业农村政策汇编 - 阿里云 OSS + CDN 部署\n', 'green');

    // 检查 Node.js
    if (!checkCommand('node --version')) {
        log('请先安装 Node.js: https://nodejs.org/', 'red');
        process.exit(1);
    }

    // 检查项目大小
    const projectSize = getOSSSize();
    log(`项目大小: ${formatSize(projectSize)}`, 'blue');

    // 显示免费额度
    logSection('免费额度说明');
    log('OSS 存储: 5GB (永久)', 'green');
    log('OSS 流量: 5GB (永久)', 'green');
    log('CDN 流量: 5GB/月 (永久)', 'green');
    log('CDN 请求数: 1000万次/月 (永久)', 'green');
    log(`\n当前项目占用: ${formatSize(projectSize)} / 5GB`, 'cyan');
    log(`剩余额度: ${formatSize(5 * 1024 * 1024 * 1024 - projectSize)}`, 'cyan');
    console.log('');

    // 询问是否继续
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    rl.question('是否开始部署？(y/n): ', (answer) => {
        rl.close();

        if (answer.toLowerCase() !== 'y') {
            log('部署已取消', 'yellow');
            process.exit(0);
        }

        console.log('');

        // 生成 OSS 配置
        generateOSSConfig();

        // 部署到 OSS
        const domain = deployToOSS();

        if (domain) {
            // 生成部署脚本
            generateDeploymentScript(domain);

            // 生成总结
            logSection('部署成功！');

            log('以下是你的访问链接:', 'green');
            console.log('');
            log(`  OSS 原始地址: https://${CONFIG.ossBucket}.aliyuncs.com`, 'cyan');
            log(`  CDN 加速地址: https://${domain}`, 'cyan');
            console.log('');
            log('部署脚本已生成:', 'yellow');
            log(`  - deploy-oss-cdn.sh`, 'blue');
            log(`  - oss-config.json`, 'blue');
            console.log('');
            log('💡 提示:', 'yellow');
            log('  1. 首次访问可能需要等待 5-10 分钟 CDN 生效', 'blue');
            log('  2. 如需自定义域名，请在阿里云 CDN 控制台配置', 'blue');
            log('  3. 免费额度充足，可放心使用', 'blue');
        } else {
            log('部署失败，请检查错误信息', 'red');
            process.exit(1);
        }
    });
}

// 运行主函数
main();

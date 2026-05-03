# 阿里云 OSS + CDN 部署指南

## 🚀 快速部署

### 方式一：使用自动部署脚本（推荐）

```bash
cd "C:\Users\16492\Desktop\农业农村政策汇编"
npm install
node deploy-oss.js
```

### 方式二：手动部署

#### 1. 安装 ossutil

**Windows 下载**:
```bash
# 下载 ossutil
curl -L -o ossutil64.exe https://gosspublic.alicdn.com/ossutil/1.7.16/ossutil64.exe

# 配置 ossutil
ossutil64.exe config
```

**Linux/Mac 下载**:
```bash
# 下载 ossutil
wget https://gosspublic.alicdn.com/ossutil/1.7.16/ossutil64

# 添加执行权限
chmod +x ossutil64

# 配置 ossutil
./ossutil64 config
```

#### 2. 配置 ossutil

访问 [阿里云 RAM 控制台](https://ram.console.aliyun.com/manage/ak) 获取 AccessKey：

1. 登录阿里云
2. 进入 RAM 访问控制
3. 创建 AccessKey（建议使用 RAM 子账号）
4. 复制 AccessKey ID 和 AccessKey Secret

运行配置命令：
```bash
ossutil64 config
```

按提示输入：
- Endpoint: `oss-cn-hangzhou`
- AccessKey ID: `你的 AccessKey ID`
- AccessKey Secret: `你的 AccessKey Secret`

#### 3. 创建 Bucket

```bash
# 创建 Bucket
ossutil64 mb oss://agricultural-policy-assembly-oss

# 设置公共读权限
ossutil64 setacl -r oss://agricultural-policy-assembly-oss --acl public-read
```

#### 4. 上传文件

```bash
# 上传所有文件
ossutil64 cp -r . oss://agricultural-policy-assembly-oss/
```

#### 5. 配置 CDN 加速

1. 登录 [阿里云 CDN 控制台](https://cdn.console.aliyun.com/)
2. 添加域名
   - 加速域名: `agricultural-policy-assembly.cdn.aliyuncs.com`
   - 源站类型: OSS 源
   - 源站地址: `agricultural-policy-assembly-oss.oss-cn-hangzhou.aliyuncs.com`
3. 提交审核（通常 5-10 分钟生效）

---

## 📊 免费额度

| 产品 | 免费额度 | 持续时间 |
|------|----------|----------|
| OSS 存储 | 5GB | 永久 |
| OSS 流量 | 5GB | 永久 |
| CDN 流量 | 5GB/月 | 永久 |
| CDN 请求数 | 1000万次/月 | 永久 |

---

## 📈 项目需求分析

### 当前项目大小

| 文件类型 | 数量 | 大小 |
|----------|------|------|
| HTML 文件 | 12个 | ~1MB |
| CSS 文件 | 1个 | ~200KB |
| JS 文件 | 1个 | ~5KB |
| 图片 | 1个 | ~50KB |
| **总计** | **15个** | **~1.3MB** |

### 免费额度使用情况

| 项目 | 占用 | 免费额度 | 剩余 |
|------|------|----------|------|
| OSS 存储 | 1.3MB | 5GB | ✅ 98.7% |
| CDN 流量 | ~100MB/月 | 5GB | ✅ 98% |
| CDN 请求数 | ~30万次/月 | 1000万次 | ✅ 97% |

**结论**: ✅ **完全够用！**

---

## 🌐 访问地址

部署成功后，你将获得：

- **CDN 加速地址**: `https://agricultural-policy-assembly.cdn.aliyuncs.com`
- **OSS 原始地址**: `https://agricultural-policy-assembly-oss.oss-cn-hangzhou.aliyuncs.com`

---

## 🎨 自定义域名

### 方式一：使用阿里云免费域名

1. 登录 [阿里云域名控制台](https://dc.console.aliyun.com/)
2. 购买或使用已有域名
3. 在 CDN 控制台添加自定义域名
4. 配置 DNS 解析

### 方式二：使用 Cloudflare 代理

1. 在 Cloudflare 添加你的域名
2. 将 DNS 记录指向阿里云 CDN
3. Cloudflare 会自动优化和加速

---

## 🔧 常用命令

### 查看文件列表
```bash
ossutil64 ls oss://agricultural-policy-assembly-oss
```

### 删除文件
```bash
ossutil64 rm oss://agricultural-policy-assembly-oss/file.html
```

### 删除所有文件
```bash
ossutil64 rm -r oss://agricultural-policy-assembly-oss
```

### 同步本地文件
```bash
ossutil64 cp -r . oss://agricultural-policy-assembly-oss/
```

---

## 📝 注意事项

1. **首次访问**: CDN 生效需要 5-10 分钟
2. **免费额度**: OSS 流量永久免费，CDN 流量每月 5GB
3. **自定义域名**: 需要购买域名
4. **备份**: 建议定期备份重要文件

---

## 🆘 故障排除

### CDN 无法访问

1. 检查 CDN 域名是否已审核通过
2. 等待 5-10 分钟让 DNS 生效
3. 清除浏览器缓存

### 文件上传失败

1. 检查 AccessKey 是否正确
2. 确认 Bucket 是否存在
3. 检查网络连接

### 权限问题

1. 确认 Bucket 权限设置为公共读
2. 检查文件 ACL 设置

---

## 📚 相关链接

- [阿里云 OSS 文档](https://help.aliyun.com/product/31815.html)
- [阿里云 CDN 文档](https://help.aliyun.com/product/29844.html)
- [ossutil 工具文档](https://help.aliyun.com/document_detail/120075.html)
- [RAM 访问控制](https://ram.console.aliyun.com/manage/ak)
- [CDN 控制台](https://cdn.console.aliyun.com/)

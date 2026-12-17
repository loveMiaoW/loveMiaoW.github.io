# LOVEMIAOW 笔记本使用与部署文档

本项目由 noteServer（Docute 笔记本）转换而来，并已导入 loveMiaoW 的 **47 篇文章**。

页面保留原站风格：顶部导航、左侧目录树、左下角主题切换、Canvas 动态线条背景、彩色滚动条、文章日期、图片自适应和 Busuanzi 访问统计。

## 1. 项目结构

```text
noteServer-hexo/
├── _config.yml                  # 站点配置：标题、域名、文章路径等
├── package.json                 # 依赖与 npm 命令
├── hexo-run.js                  # Hexo 8 命令包装脚本
├── source/
│   ├── welcome.md               # 首页欢迎页
│   ├── _posts/                  # 所有 Markdown 文章
│   └── images/notes/            # 文章图片
├── themes/docute/
│   ├── _config.yml              # 导航与主题配置
│   ├── layout/                  # 页面模板
│   ├── scripts/sidebar.js       # 按文章日期年份生成侧边栏
│   └── source/                  # 主题 CSS、JS、字体与背景脚本
├── tools/
│   ├── migrate-lovemiaow.py     # loveMiaoW 文章迁移脚本
│   └── migration-manifest.json  # 47 篇文章的迁移清单
└── public/                      # 构建产物；部署时上传这个目录
```

`public/` 是生成目录，不要手工维护。修改文章或主题后，必须重新构建。

## 2. 首次准备

需要安装 Node.js 18 或更高版本。进入项目目录后执行：

```bash
npm install
```

本项目使用 `hexo-run.js` 包装 Hexo 8 命令，避免 hexo-cli 4 的项目配置加载问题。日常使用下面的 npm 命令即可。

## 3. 日常使用

### 3.1 本地预览

```bash
npm start
```

浏览器打开：

```text
http://localhost:4000
```

按 `Ctrl+C` 停止服务。

### 3.2 新建文章

```bash
node hexo-run.js new "文章标题"
```

也可以直接在 `source/_posts/` 中新建 `.md` 文件。推荐文件名：

```text
2026-12-17-文章标题.md
```

文章 front-matter 示例：

```markdown
---
title: "文章标题"
date: 2026-12-17 20:00:00
categories: ["随笔"]
---

正文内容……
```

左侧目录根据文章 `date` 自动按年份分组，年份内按发布日期倒序，直接显示文章标题：

```text
2026
├── 0922_近几日的思考-穷极一生，我们应该追求什么
├── 0916_猫到中年
└── 0911_天堂旅行团
2025
├── 0825_你笑起来好丑
└── 0823_大学生见面会
```

`categories` 仍会用于 Hexo 分类页，但不再决定侧边栏目录。

### 3.3 添加图片

推荐把图片放到：

```text
source/images/notes/2026/12/example.png
```

正文中绝对路径引用：

```markdown
![图片说明](/images/notes/2026/12/example.png)
```

图片会自动按正文宽度等比缩放，完整显示且不变形。不要使用本机 `C:/...` 路径。

### 3.4 修改首页

首页内容位于：

```text
source/welcome.md
```

修改后重新构建即可。

### 3.5 修改导航

编辑：

```text
themes/docute/_config.yml
```

例如：

```yaml
nav:
  - title: 首页
    link: /
  - title: github
    link: https://github.com/loveMiaoW
```

### 3.6 构建网站

```bash
npm run build
```

成功后产物位于 `public/`。

清理旧产物并重新构建：

```bash
npm run clean
npm run build
```

### 3.7 修改外观

- 页面布局：`themes/docute/layout/`
- 侧边栏：`themes/docute/layout/_partial/sidebar.ejs`
- 配色与主题：`themes/docute/source/css/noteserver-theme.css`
- 动态背景：`themes/docute/source/js/line.js`
- 滚动条：`themes/docute/source/css/scroll.css`
- 访问统计：`themes/docute/source/js/busuanzi.min.js`

## 4. 部署到 lovemiaow.github.io

日常修改文章、预览、提交和发布的完整教程见 [`DEPLOY-ACTIONS.md`](DEPLOY-ACTIONS.md)。本项目使用 GitHub Actions：master 存源码，main 存自动构建的页面，不要再手动复制 public。手动部署方式见 [`DEPLOY.md`](DEPLOY.md)，仅适用于不使用 Actions 的场景。

目标地址：

```text
https://lovemiaow.github.io/
```

### 4.1 先修改站点域名

编辑项目根目录 `_config.yml`：

```yaml
url: https://lovemiaow.github.io
root: /
```

这一步对文章链接、资源和访问统计很重要。

### 4.2 重新构建

```bash
npm run build
```

### 4.3 准备部署仓库

如果本机还没有部署仓库，执行：

```bash
git clone https://github.com/loveMiaoW/loveMiaoW.github.io.git deploy-lovemiaow
```

如果仓库已存在，进入该仓库目录并确认当前分支，通常为 `main`。

### 4.4 用 public 内容更新仓库

以下命令会以最新构建结果替换部署仓库中的网站文件。执行前先确认 `deploy-lovemiaow` 是独立克隆且没有未提交修改。

```bash
cd deploy-lovemiaow
git switch main
git pull origin main
git rm -r .
cd ..
cp -r public/. deploy-lovemiaow/
cd deploy-lovemiaow
git add .
git commit -m "Deploy Hexo site"
git push origin main
```

如果部署仓库使用 `master` 分支，把命令中的 `main` 改成 `master`。

### 4.5 开启 GitHub Pages

打开 GitHub 仓库页面：

```text
Settings → Pages
```

设置：

- Source：Deploy from a branch
- Branch：`main`
- Folder：`/(root)`

保存后等待 GitHub Pages 完成部署，然后访问：

```text
https://lovemiaow.github.io/
```

## 5. 后续更新流程

每次写完文章或修改主题，先本地预览，再提交源码并推送 master：

```bash
npm start
# 检查后按 Ctrl+C
npm run build
git add .
git commit -m "Update posts"
git push origin master
```

GitHub Actions 会自动构建并将 `public/` 发布到 main，无需手工复制构建产物。

标准流程：

1. 在 `source/_posts/` 写文章。
2. `npm start` 本地检查。
3. `npm run build` 构建。
4. 将 `public/` 发布到 GitHub Pages。
5. 访问正式域名验证。

## 6. 访问统计说明

文章页已接入 loveMiaoW 原来使用的 Busuanzi API：

```text
https://cdn.busuanzi.cc/api.php
```

部署到正式域名后即可按文章 URL 统计浏览量。

注意：

- API 会禁用 `localhost` 和 `127.0.0.1`，本地预览显示“域名/IP已被禁用”属于正常现象。
- 必须使用正式域名访问，统计才会生效。
- 页面浏览次数不是实时评论数，也不是 Hexo 内置功能。
- 如果更换域名，旧域名的浏览量不会自动迁移到新域名统计中。

## 7. 当前内容迁移情况

- 已迁移文章：47 篇
- 已本地化图片引用：22 个
- 仍使用原 CDN 的图片：4 张（迁移时源站下载失败）
- 演示用示例文章：已移除
- 文章日期：已恢复
- 侧边栏：按发布日期年份分组，年份内按时间倒序显示文章标题

迁移清单：

```text
tools/migration-manifest.json
```

## 8. 常见问题

### 侧边栏没有更新

侧边栏根据文章 `date` 自动生成。检查 front-matter 日期，然后重新执行 `npm run build`。

### 图片不显示

检查图片是否位于 `source/images/notes/`，正文是否使用 `/images/notes/...` 路径，并确认构建后 `public/images/notes/` 中存在该文件。

### 首页没有更新

修改的是 `source/welcome.md`，不是 `public/index.html`。修改源文件后必须重新构建。

### 部署后仍是旧页面

确认推送的是最新 `public/` 内容，并检查 GitHub Pages 的部署状态。必要时执行 `npm run clean && npm run build` 后重新发布。

### 不要直接修改 public

`public/` 会被下一次构建覆盖。文章、图片和主题都应修改对应的源文件。

## 9. 备份建议

建议保留两个仓库：

1. **源码仓库**：保存整个 `noteServer-hexo` 项目，但排除 `node_modules/`、`public/`、`db.json`。
2. **部署仓库**：`loveMiaoW/loveMiaoW.github.io`，只保存构建后的网站文件。

这样即使部署仓库被覆盖，文章源码和主题仍然可以恢复。

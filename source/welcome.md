---
layout: welcome
title: 欢迎
date: 2023-12-18 17:04:00
---

# 欢迎

> "程序员，就像诗人一样，几乎仅仅工作在单纯的思考中。程序员凭空地运用自己的想象，来建造自己的“城堡”。很少有这样的介质 —— 创造的方式如此得灵活，如此得易于精炼和重建，如此得容易实现概念上的设想。"
>
> —— 《人月神话》

这里是<span style="font-size:35px;">MrLiu</span>的笔记本😀，左侧（移动端在左上角）是我的笔记，持续更新...

<span style="font-size:50px;">我,</span>某双非本科、写代码专业在读，热爱技术，喜欢思考，是一只快乐、上进的调包侠。

很懒，懒到没有手搭博客的欲望。

很菜，菜到只能调调包才能维持得了生活这样子。

很无趣，无趣到没有女孩子喜欢🐕。



# GitHub Actions 自动部署说明

## 分支约定

```text
master  → Hexo 源码、文章、主题、依赖配置
main    → hexo build 后的 public/ 静态页面
```

以后只需要推送 `master`，GitHub Actions 会自动构建并更新 `main`。

## 日常更新速查

推荐在仓库根目录操作，日常只需记住：

```bash
git pull origin master
npm start
# 修改文章并保存，浏览器预览无误后按 Ctrl+C 停止服务
npm run build
git add .
git commit -m "Update posts"
git push origin master
```

推送后打开 [Actions 页面](https://github.com/loveMiaoW/loveMiaoW.github.io/actions)，等待 `Deploy Hexo to GitHub Pages` 显示绿色对勾，再访问 https://lovemiaow.github.io/ 验证。

### 第一次在新电脑上准备

安装 Node.js 22 LTS，然后克隆源码：

```bash
git clone https://github.com/loveMiaoW/loveMiaoW.github.io.git lovemiaow-source
cd lovemiaow-source
git switch master
npm ci
```

如果本机 HTTPS 推送报 `CRYPT_E_NO_REVOCATION_CHECK`，可临时改用 GitHub SSH 的 443 端口（需已配置 SSH 密钥）：

```bash
git -c core.sshCommand="ssh -p 443 -o StrictHostKeyChecking=accept-new" push git@ssh.github.com:loveMiaoW/loveMiaoW.github.io.git master:master
```

这只是本机 Git 传输问题，与 Actions 无关；推送成功后会照常自动部署。

### 写一篇文章并上传（完整示例）

1. 进入克隆的源码目录，确认在 `master` 分支，不要手动切换到 `main`。
2. 新建文章（以下命令在本项目根目录执行）：

   ```bash
   node hexo-run.js new "我的新文章"
   ```

3. 在 `source/_posts/` 找到生成的 `.md` 文件，建议文件头写成：

   ````markdown
   ---
   title: "我的新文章"
   date: 2026-12-17 20:00:00
   categories: ["随笔"]
   ---

   这里是正文，支持 **粗体**、*斜体*、~~删除线~~、引用和列表。

   > 普通引用

   > [!NOTE] 提示标题
   > 这是 Obsidian 风格提示块。

   ```js
   console.log("Hello");
   ```

   | 项目 | 状态 |
   | --- | --- |
   | 写作 | 完成 |

   - [x] 完成任务
   - [ ] 待办事项

   ![示例图片](/images/notes/my-image.png)
   ````

4. 图片放到 `source/images/notes/my-image.png`，正文写 `/images/notes/my-image.png`。不要使用 `C:/...` 本机路径。
5. 本地检查：

   ```bash
   npm start
   ```

   打开 `http://localhost:4000`。访问统计提示本地 IP 被禁用是正常现象。
6. 停止预览并检查正式构建：

   ```bash
   npm run build
   ```

7. 提交并推送：

   ```bash
   git status
   git add .
   git commit -m "Add my new post"
   git push origin master
   ```

8. 在 Actions 页面等待部署完成，再访问正式网址。目录年份、文章顺序和 `MMDD_` 前缀由 front-matter 的 `date` 自动生成，不必手工改目录文件。

### 修改已有文章

直接编辑 `source/_posts/` 中对应的 `.md` 文件，保存后重复“本地预览 → 构建 → 提交 → 推送”即可。文件名不影响链接，不建议修改已发布文章的文件名，否则旧网址可能失效。

### 修改首页、导航或外观

- 首页：编辑 `source/welcome.md`
- 导航：编辑 `themes/docute/_config.yml`
- 配色、Markdown 样式：编辑 `themes/docute/source/css/noteserver-theme.css`
- 页面布局：编辑 `themes/docute/layout/`

不要编辑 `public/`，它会在每次构建时被重新生成。

### 不安装环境，直接在 GitHub 网页上修改

打开仓库 → 确认分支为 `master` → 进入 `source/_posts/` → 点击文章文件 → 铅笔图标 → 编辑 → `Commit changes`。这会触发 Actions，但网页方式不方便预览和添加图片，日常写作更推荐本地方式。

---

## 1. 确认 Actions 文件位于 master

项目已提供：

```text
.github/workflows/deploy.yml
```

该文件必须存在于 `master` 分支，Actions 才会在推送 master 时触发。

触发条件：

- 推送 `master` 分支
- 在 Actions 页面手动点击 `Run workflow`

---

## 2. 将源码推送到 master

进入 `noteServer-hexo` 目录。

如果目录还没有 Git 仓库：

```bash
git init
git branch -M master
git remote add origin https://github.com/loveMiaoW/loveMiaoW.github.io.git
git add .
git commit -m "Add Hexo source and deploy workflow"
git push -u origin master
```

如果已经是 Git 仓库，只需要执行：

```bash
git switch master
git add .
git commit -m "Add Hexo auto deploy"
git push origin master
```

如果远程仓库已经有 master，先执行：

```bash
git pull origin master --rebase
git push origin master
```

---

## 3. Actions 会自动完成

工作流位于：

```text
.github/workflows/deploy.yml
```

每次推送 master 后自动执行：

1. 检出 master 源码。
2. 安装 Node.js 22。
3. 执行 `npm ci` 安装依赖。
4. 把 `_config.yml` 的 `url` 改为 `https://lovemiaow.github.io`。
5. 执行 `npm run build` 生成 `public/`。
6. 将 `public/` 发布到同仓库的 `main` 分支。

本地不需要手动执行构建或复制文件。

---

## 4. 设置 GitHub Pages

打开：

```text
https://github.com/loveMiaoW/loveMiaoW.github.io/settings/pages
```

设置：

```text
Source: Deploy from a branch
Branch: main
Folder: /(root)
```

保存后访问：

```text
https://lovemiaow.github.io/
```

---

## 5. 检查 Actions 是否成功

打开：

```text
https://github.com/loveMiaoW/loveMiaoW.github.io/actions
```

成功时会显示：

```text
Deploy Hexo to GitHub Pages  ✓
```

失败时点击对应记录查看日志。常见原因：

- `npm ci` 失败：检查 `package-lock.json` 是否已提交。
- 推送 main 权限不足：检查 Settings → Actions → General → Workflow permissions，选择 Read and write permissions。
- 找不到主题：确认 `themes/docute/` 已提交到 master。
- 找不到文章或图片：确认 `source/` 已提交到 master。
- 构建命令失败：在本地先执行 `npm ci && npm run build` 复现。
- 提示 `The docute theme could not be found`：master 缺少 `themes/docute/`，按下面命令补齐并强制提交。
- 提示找不到 `package.json`：master 缺少 `package.json` 和 `package-lock.json`，需要一起提交。
- 没有触发自动部署：确认 `.github/workflows/deploy.yml` 已提交到 master，且 Actions 页面存在 `Deploy Hexo to GitHub Pages`。

### 补齐遗漏的源码文件

在克隆的仓库目录执行，把本地项目中的主题、依赖清单和工作流重新复制进去：

```bash
git switch master
cp -r "C:/Users/myGamepp/WorkBuddy/2026-12-13-13-19-17/noteServer-hexo/themes" .
cp "C:/Users/myGamepp/WorkBuddy/2026-12-13-13-19-17/noteServer-hexo/package.json" .
cp "C:/Users/myGamepp/WorkBuddy/2026-12-13-13-19-17/noteServer-hexo/package-lock.json" .
cp -r "C:/Users/myGamepp/WorkBuddy/2026-12-13-13-19-17/noteServer-hexo/.github" .
git add -f themes package.json package-lock.json .github
git status
git commit -m "Fix missing Hexo theme and workflow"
git push origin master
```

---

## 6. 以后更新文章

正常修改源码后执行：

```bash
git add .
git commit -m "Update posts"
git push origin master
```

推送完成后等待 Actions 完成，再访问正式域名验证。

---

## 7. 图片会不会上传

会。

本地图片位于：

```text
source/images/notes/
```

构建后进入：

```text
public/images/notes/
```

Actions 会把整个 `public/` 发布到 main，因此图片会随页面一起部署。

仍保留原 CDN 链接的 4 张图片不会复制原图，但链接仍可正常访问。

---

## 8. 重要提醒

- `main` 分支会被自动部署流程替换，不要在 main 上手工修改文件。
- 当前工作流使用 `force_orphan: true`，main 会只保留最新构建产物，不保留旧提交历史。
- 不要再使用 README 中手动复制 public 的部署方式，两种方式选一种即可。
- 本地 `.gitignore` 已忽略 `public/`、`node_modules/` 和 `db.json`，它们不应提交到 master。
- `package-lock.json` 必须提交，否则 `npm ci` 无法稳定复现依赖。









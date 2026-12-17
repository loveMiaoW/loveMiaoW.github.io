# GitHub Actions 自动部署说明

## 分支约定

```text
master  → Hexo 源码、文章、主题、依赖配置
main    → hexo build 后的 public/ 静态页面
```

以后只需要推送 `master`，GitHub Actions 会自动构建并更新 `main`。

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

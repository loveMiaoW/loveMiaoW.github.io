# 部署说明：loveMiaoW.github.io

本文用于把 `noteServer-hexo` 部署到：

```text
https://lovemiaow.github.io/
```

以下命令均可直接复制执行。

---

## 1. 修改正式域名

编辑项目根目录的 `_config.yml`，把 `url` 改为：

```yaml
url: https://lovemiaow.github.io
root: /
```

完整关键配置：

```yaml
title: LOVEMIAOW的笔记本
url: https://lovemiaow.github.io
root: /
theme: docute
```

---

## 2. 安装依赖

进入 `noteServer-hexo` 目录后执行：

```bash
npm install
```

---

## 3. 构建网站

```bash
npm run clean
npm run build
```

构建成功后，会生成：

```text
public/
```

部署时只需要上传 `public/` 里的内容。

---

## 4. 第一次部署

克隆部署仓库：

```bash
git clone https://github.com/loveMiaoW/loveMiaoW.github.io.git deploy-lovemiaow
```

用构建结果替换仓库中的旧网站文件：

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

如果仓库默认分支是 `master`，执行：

```bash
git switch master
git pull origin master
git push origin master
```

并把上面 `git switch main`、`git pull origin main`、`git push origin main` 中的 `main` 全部改为 `master`。

---

## 5. 开启 GitHub Pages

打开仓库：

```text
https://github.com/loveMiaoW/loveMiaoW.github.io/settings/pages
```

设置：

```text
Source: Deploy from a branch
Branch: main
Folder: /(root)
```

点击保存，等待 GitHub Pages 部署完成。

访问：

```text
https://lovemiaow.github.io/
```

---

## 6. 以后每次更新发布

按顺序直接复制执行：

```bash
npm run clean
npm run build
cd deploy-lovemiaow
git switch main
git pull origin main
git rm -r .
cd ..
cp -r public/. deploy-lovemiaow/
cd deploy-lovemiaow
git add .
git commit -m "Update blog"
git push origin main
```

如果使用 `master` 分支，把命令里的 `main` 改为 `master`。

---

## 7. 一条命令同步 public

如果部署仓库已经存在且当前位于 `noteServer-hexo` 目录，可以先执行：

```bash
npm run clean && npm run build && cp -r public/. ../deploy-lovemiaow/
```

再进入部署仓库提交：

```bash
cd ../deploy-lovemiaow
git add -A
git commit -m "Update blog"
git push origin main
```

---

## 8. 注意事项

### 8.1 只部署 public

正确：

```text
public/index.html
public/css/
public/js/
public/images/
public/2026/...
```

不要把以下内容上传到 Pages 仓库：

```text
node_modules/
source/
themes/
_config.yml
package.json
hexo-run.js
```

### 8.2 不要直接修改 public

`public/` 每次构建都会重新生成。修改文章、图片、主题后，应修改源文件，再执行 `npm run build`。

### 8.3 访问统计

文章底部使用 Busuanzi API。正式域名可正常统计，`localhost` 和 `127.0.0.1` 会被 API 禁用，这是正常现象。

### 8.4 部署后没有变化

依次检查：

1. `_config.yml` 中的 `url` 是否已改为正式域名。
2. 是否执行了 `npm run clean && npm run build`。
3. `public/` 是否同步到部署仓库。
4. 是否已经 `git push`。
5. GitHub 仓库 Settings → Pages 是否使用正确分支和根目录。
6. GitHub Actions / Pages 是否显示部署成功。

### 8.5 建议保存源码仓库

建议把整个 `noteServer-hexo` 源码单独备份到私有仓库。`deploy-lovemiaow` 只保存生成后的静态文件。

源码仓库应忽略：

```text
node_modules/
public/
db.json
*.log
.DS_Store
```

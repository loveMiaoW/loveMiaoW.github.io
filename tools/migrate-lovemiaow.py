"""Convert the exported loveMiaoW static site into Hexo posts."""
import json
import re
import shutil
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

from bs4 import BeautifulSoup
from markdownify import markdownify

BASE = Path(__file__).resolve().parents[1]
SOURCE = BASE.parent / "loveMiaoW" / "loveMiaoW.github.io-master"
POSTS = BASE / "source" / "_posts"
IMAGES = BASE / "source" / "images" / "notes"

POSTS.mkdir(parents=True, exist_ok=True)
IMAGES.mkdir(parents=True, exist_ok=True)


def article_pages():
    for path in SOURCE.rglob("index.html"):
        parts = path.relative_to(SOURCE).parts
        if len(parts) != 5 or not all(re.fullmatch(r"\d+", x) for x in parts[:3]):
            continue
        soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
        title = soup.select_one("article h1")
        body = soup.select_one("article .prose")
        if title and body:
            yield path, soup, title.get_text(" ", strip=True), body


pages = list(article_pages())
image_urls = sorted({
    img["src"]
    for _, _, _, body in pages
    for img in body.select("img[src]")
    if img["src"].startswith("http")
})


def download_image(url):
    parsed = urllib.parse.urlsplit(url)
    relative = urllib.parse.unquote(parsed.path).lstrip("/")
    target = IMAGES / relative
    if target.exists():
        return url, "/images/notes/" + relative
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(request, timeout=30) as response:
            data = response.read()
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
        return url, "/images/notes/" + relative
    except Exception as exc:
        print(f"图片下载失败，保留原链接：{url} ({exc})")
        return url, url


with ThreadPoolExecutor(max_workers=6) as pool:
    replacements = dict(pool.map(download_image, image_urls))

manifest = []
for path, soup, title, body in pages:
    time_tag = soup.select_one("article time")
    iso_date = time_tag.get("datetime") if time_tag else "2024-01-01T00:00:00"
    date = datetime.fromisoformat(iso_date.replace("Z", "+00:00")).strftime("%Y-%m-%d %H:%M:%S")
    categories = []
    for link in soup.select('a[href*="/categories/"]'):
        category = urllib.parse.unquote(link.get_text(" ", strip=True))
        if category and category not in categories:
            categories.append(category)

    for tag in body.select("script, style"):
        tag.decompose()
    for img in body.select("img[src]"):
        img["src"] = replacements.get(img["src"], img["src"])

    content = markdownify(str(body), heading_style="ATX", bullets="-").strip()
    slug = path.parent.name
    filename = f"{date[:10]}-{slug}.md"
    front_matter = "---\n" + "\n".join([
        f"title: {json.dumps(title, ensure_ascii=False)}",
        f"date: {date}",
        "categories: " + json.dumps(categories, ensure_ascii=False),
        "---",
    ]) + "\n\n"
    (POSTS / filename).write_text(front_matter + content + "\n", encoding="utf-8")
    manifest.append({"file": filename, "title": title, "source": str(path.relative_to(SOURCE))})

(BASE / "tools" / "migration-manifest.json").write_text(
    json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(f"已迁移 {len(manifest)} 篇文章；{len(image_urls)} 张图片已处理。")

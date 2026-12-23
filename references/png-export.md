# 本地 PNG 导出与检查

使用本仓库模板生成的可信、自包含 HTML。外部来源的 HTML 先提取内容并迁移到模板，避免浏览器打开时加载远程资源。脚本只处理一张可自然延长的 `.page`，等待字体和内嵌图片解码后，按实际高度渲染。输出默认宽 `794 × 2 = 1588` 像素。保持原文件不变，给新的 PNG 选一个未使用的文件名。

## 在 ego-lite 中导出

工作环境要求使用 ego-browser 时，先运行 `ego-browser skill` 并按当前版本指引创建或复用任务空间。下面的示例复用已有页面，路径均为绝对路径。将任务名、页面标签及路径改为本次任务的实际值。

```bash
ego-browser nodejs <<'JS'
const task = await useTaskSpace("简历排版")
const page = task.page("p1")
const { pathToFileURL } = await import("node:url")
const script = pathToFileURL("/path/to/latex-resume/assets/capture.js")
const { capture } = await import(script.href)
console.log(await capture(page, "/path/to/resume.html", "/path/to/resume.png"))
JS
```

这个入口复用 ego-lite，不依赖 Playwright。按当前 ego-browser 指引完成检查并结束任务空间。

## 在可用 Playwright 的环境中导出

从 Skill 根目录执行。如果需要安装依赖，先获得用户确认。

```bash
npm install
npx playwright install chromium
node assets/capture.js /path/to/resume.html /path/to/resume.png 794 2
```

两个入口调用同一个 `capture` 函数。脚本在浏览器中将纸张 DOM 和内联样式放入 SVG 的 `foreignObject`，用 Canvas 导出 PNG，移除屏幕外边距和纸张阴影。导出不会改变 HTML。遇到外链图片、解码失败、内容超宽或输出文件已存在时会报错。

## 仅有系统 Edge 时

若当前环境允许使用 Edge，可在临时 HTML 副本末尾的 `</style>` 前加入 `body{background:#fff}.page{margin:0 auto;box-shadow:none}`，保留内嵌照片。以下为 macOS 示例。按内容估算窗口高度，检查结果后调整，用新文件名重导。

```bash
edge='/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
profile="$(mktemp -d "${TMPDIR:-/tmp}/resume-edge.XXXXXX")"
source_url="$(node -e 'process.stdout.write(require("node:url").pathToFileURL(process.argv[1]).href)' "$PWD/resume-clean.html")"
test ! -e "$PWD/resume-edge.png" && "$edge" --headless=new --no-first-run \
  --user-data-dir="$profile" --hide-scrollbars --window-size=794,1600 \
  --force-device-scale-factor=2 --screenshot="$PWD/resume-edge.png" "$source_url"
```

## 验收

- 打开导出的 PNG，核对脚本返回的实际像素尺寸。白纸四边无灰底，尾行完整，没有滚动条或空白长屏。
- 对照 HTML 检查中文、姓名、联系方式、日期、指标以及分节横线。正文较长时，特别核对最后一个项目的最后一行。
- 有照片时，默认 2 倍图上的照片应为 `180 × 240` 像素。检查人物主体、右边缘和首个分节位置，避免照片变形、缺失或覆盖文字。无图时页头不留占位框。
- 如有问题，先改 HTML 或照片焦点，再以新文件名重新导出。无法使用本地渲染工具时保留 HTML，明确说明 PNG 未生成，不上传第三方网站。

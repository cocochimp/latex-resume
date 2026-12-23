# A4 视觉规范（a4-classic）

单栏 A4 简历，深蓝黑主色配合分节横线，屏幕展示带灰底和纸张阴影，导出 PNG 时使用纯白底。骨架见 [HTML 模板](../assets/resume-template.html)。

## 页面与尺寸

- 纸张宽度 `210mm`，最小高度 `297mm`，内边距 `16mm 18mm 18mm`，内容超出时自然延伸，不强制压成一页。
- 屏幕背景 `#e9ecef`，白纸居中，外边距 `24px auto`，配 `box-shadow: 0 2px 14px rgba(0,0,0,.12)`。
- 导出脚本在截图时去掉纸张上下外边距和阴影，源文件保留屏幕预览样式。

## 照片嵌入与裁切

使用新版模板填好正文，保留 `.resume-info` 之后、`</header>` 之前唯一的 `<!-- resume-photo -->` 标记。没有照片就保留注释，文字自动占满整行，不插入空的 `img`。旧版 HTML 缺少标记时，先在副本里换用新版模板的样式和页头结构，原有姓名、意向、联系方式放入 `.resume-info`，正文和加粗保持不变。

从 Skill 根目录运行下列命令。输入照片可用 JPEG、PNG 或 WebP，输出必须使用新文件名。

```bash
node scripts/embed-photo.js resume.html photo.jpg resume-photo.html
node scripts/embed-photo.js resume-photo.html new.png resume-updated.html
node scripts/embed-photo.js resume-updated.html --remove resume-text.html
```

- 照片默认在右上角，与正文右边缘对齐。宽度由 `--photo-width` 控制，默认 `90px`，高度由 3:4 比例自动计算为 `120px`。左侧文字与照片相隔 `20px`，长字段自动换行。
- `object-fit: cover` 等比填满照片框。方图或横图通常裁掉两侧，偏长竖图裁掉上下部分。默认 `--photo-position: 50% 35%`。人物靠左时减小第一个百分比，头顶被裁时减小第二个百分比，按预览调整。
- 图片数据原样内嵌，CSS 只影响可见范围。分享 HTML 时会带上原图、裁切范围外的内容及可能存在的 EXIF 信息。如果只需分享可见效果，发送最终 PNG。

## 颜色变量

| 变量 | 色值 | 用途 |
| --- | --- | --- |
| `--accent` | `#131A28` | 姓名、分节标题、指标、主强调 |
| `--body` | `#333333` | 正文与标签文字 |
| `--muted` | `#6b7280` | 时间、联系方式等次要信息 |
| `--rule` | `#999999` | 分节横线 |
| `--screen-bg` | `#e9ecef` | 屏幕展示底色 |

## 字体与排版

- 字体栈：`-apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Heiti SC", sans-serif`。
- 姓名约 `32px/800`，求职意向 `14px/700`，联系方式 `12.5px`，使用 muted 色。
- 分节标题 `h2` 约 `15.5px/800`，底部加 `1px` 横线，标题与正文间距统一。
- 正文条目 `13px`、行高 `1.6`，列表使用悬挂缩进，条目之间留固定间距。

## 组件约定

- **条目头**：左侧加粗条目标题，右侧时间右对齐，使用弹性布局并允许换行。
- **标签 `.tag`**：小标题和字段名加粗，引导读者快速定位。
- **短语 `strong`**：`700` 字重、正文色，用于原文加粗的关键短语，与主色指标区分。
- **指标 `.metric`**：`800` 字重并使用主色，仅用于原文加粗的量化数字，不混用颜色。
- **技术栈**：用间隔号串联，字号略小于正文，保持一行可读。
- **缺失字段**：时间等字段源数据没有时直接留空，不显示「待补充」等占位文字。

## 打印与资源

- `@media print` 去掉背景和阴影，`@page` 设为 A4、边距 `14mm 16mm`。
- 页头、单条 `li`、`h2` 和条目头避免从中切断。分节和 `.entry` 允许跨页，避免整块被推到下一页。
- 内容结束后的页尾留白属于正常，需要消除的是分节之间的中间断档。
- favicon 使用内联 data URI SVG，单文件自包含，不引用外部字体、样式或脚本。
- 所有文字保持可编辑文本，不使用位图替代，便于后续修改和重新导出。

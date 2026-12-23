# latex-resume · 中文简历排版 Skill

把旧简历、项目笔记或口述经历整理成一份中文技术简历，交付 **可编辑的单文件 HTML** 和 **2 倍高清 PNG**。可以从简历诊断开始，也可以只换一张照片，保留原文。

## 怎么用

| 你想做什么 | 直接对 Codex 说 |
| --- | --- |
| 优化旧简历 | 帮我检查这份 PDF 简历，目标岗位是 Java 后端实习。先列问题，我确认后再改。 |
| 整理项目经历 | 把这份项目笔记整理成简历条目，保留有依据的指标，去掉面试备注。 |
| 给简历加照片 | 用附件里的照片放在简历右上角，按竖版 3:4 裁切，正文一个字都不要改。 |
| 同时保留两版 | 用这份 HTML 分别导出有照片和无照片的 PNG，保留原文件。 |

重写时按 **诊断 → 内容确认 → 排版预览 → 导出** 分步完成。只加照片或只导出时，直接处理指定部分。默认使用 A4 宽度，内容较长时 PNG 自然延伸，打印时按 A4 分页。

## 效果预览

![完整技术简历示例，包含右上角 3:4 头像、教育经历、专业技能、实习经历和项目经历](docs/assets/preview.jpg)

> 示例中的姓名、年龄和联系方式均为虚构信息，部分经历已打码。照片可选，未添加时页头文字占满整行。


## 安装

将仓库克隆到个人 Skill 目录。下面以 Codex 为例。

```bash
git clone https://github.com/cocochimp/latex-resume.git ~/.agents/skills/latex-resume
```

在新会话中输入 `$latex-resume` 并附上简历或项目材料。也可以将仓库克隆到 Claude Code 的 `~/.claude/skills/latex-resume` 目录。

## 本地处理照片和导出

照片脚本只需要 Node.js。以新版模板生成的 `resume.html` 为例，在仓库根目录运行以下命令，按需替换文件路径。

```bash
# 添加照片
node scripts/embed-photo.js resume.html photo.jpg resume-photo.html

# 替换或移除照片，均另存为新文件
node scripts/embed-photo.js resume-photo.html another.png resume-new.html
node scripts/embed-photo.js resume-photo.html --remove resume-text.html
```

支持 JPEG、PNG、WebP。照片等比填满右上角的 `90 × 120` 像素区域。若头顶被裁掉，在 HTML 中调小 `--photo-position` 的第二个百分比。旧模板迁移和焦点调整见[照片嵌入与裁切](references/visual-spec.md#照片嵌入与裁切)。

**分享前请注意**，HTML 内嵌完整原图，包含裁切区域外的内容和可能存在的 EXIF 信息。对外只需展示简历时，可发送 PNG。

使用 Playwright 导出 PNG 时，首次运行需安装依赖。使用 ego-lite 可直接按[本地导出说明](references/png-export.md)操作，跳过安装。

```bash
npm install
npx playwright install chromium
node assets/capture.js resume-photo.html resume-photo.png
```

默认 PNG 宽 1588 像素，照片为 180 × 240 像素。项目使用 HTML 和 CSS 排版，无需 LaTeX 环境。

## 目录结构

```text
latex-resume/
├── SKILL.md                     # 触发场景与处理流程
├── assets/
│   ├── resume-template.html     # A4 模板和打印样式
│   └── capture.js               # 本地 PNG 导出
├── scripts/embed-photo.js       # 添加、替换、移除照片
├── references/                  # 简历诊断、内容编写、排版与导出规范
├── docs/assets/preview.jpg      # 完整简历预览
└── tests/                       # 回归测试
```

运行 `node --test` 检查照片嵌入、替换、移除和文件保护。

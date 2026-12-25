# ccao2679.com · Hugo 版个人主页

首页采用左侧简介、右侧照片的布局，下面保留研究与项目时间流；手机端自动改为上下排列。使用系统字体和一个 CSS 文件，支持明暗模式。栏目页和话题页在构建时生成，部署在 GitHub Pages 上，不需要服务器。

## 目录结构

```
hugo.toml                 站点配置：名字、tagline、导航、GitHub 链接
preview.toml              只在生成离线预览时叠加（.html 平铺 + 相对链接 + CSS 内联）
content/
  about.md                科研与工程经历；availability 字段控制首屏下方的求职提示区（pinned: true）
  research/  projects/  coursework/  notes/
                          每个 .md 是一条条目，所在文件夹就是它的栏目
  publications/_index.md  论文页（内容来自 data/publications.toml）
  research/_index.md 等   栏目的一句话介绍（intro），显示在名字下面那一行
  contact/_index.md       联系方式页
layouts/                  模板（baseof / home / section / term / taxonomy / page + _partials）
layouts/_partials/home-hero.html  首页姓名、简短介绍、照片和 CV / 联系方式入口
static/images/chao-cao.jpg 首页个人照片，取景由 CSS 控制
assets/css/site.css       全部样式；颜色都在 :root 的 token 里（含 --fig-* 概览图配色）
assets/figs/<slug>.svg    条目的概览图，和 content 里的文件同名就会自动显示在条目左侧
assets/pubs/              论文主图
i18n/                     界面固定文字的中英文（目录、更新于…）
data/publications.toml    论文列表：first = true 的显示主图 + 讲解，其余简列
data/citations.json       引用数快照（构建时由 tools/citations.py 从 OpenAlex 刷新）
tools/figs/               概览图生成脚本（figures.py）
tools/notes/              笔记配图、实验和公开目录的构建脚本
tools/notes/library/      公开笔记索引、主题与专题配置
static/notes-ui/          文库筛选、阅读记录和章节收藏
MAINTENANCE.md            每周维护的清单（定时任务按它执行）
.github/workflows/hugo.yml  push 到 master 后自动构建并发布
```

## 本地预览

```bash
# 安装 Hugo extended（macOS）
brew install hugo
# 或者：pip install hugo

hugo server          # 打开 http://localhost:1313 ，改文件会自动刷新
```

## 新增一个仓库条目

在 `content/projects/`（或 `research/`、`coursework/`）下新建 `repo-name.md`：

```yaml
---
title: "显示的标题"
date: 2026-10-01          # 只显示到月份；条目按日期倒序排列
repo: "https://github.com/HenryVarro666/repo-name"
link: "https://demo.example.com"   # 可选：有在线地址时标题链到这里
lang: Python              # 可选：右上角的语言
stack: [LangGraph, FastAPI, Pydantic] # 可选：标题下方的技术栈标签，按实际实现选 3–5 个
stars: 3                  # 可选：右上角的星数（0 不显示）
status: "updated monthly" # 可选：日期旁边的斜体状态
live: "Live at example.com."  # 可选：会有一个很慢的“呼吸”效果
topics: [speech]          # 点状下划线的话题标签（最多 2 个，从下表选），自动生成 /topics/xxx/ 页面
---
两三句话：做了什么、结论是什么。
```

### 话题（8 个大类）

按访客找东西的方向分，不按技术细节。新条目尽量从这里选，每条最多 2 个：

| 话题 | 放什么 |
|---|---|
| `brain-imaging` | 脑影像、皮层表面、MRI 相关的研究代码 |
| `speech` | TTS、ASR、语音翻译、说话人分离 |
| `llm` | 大模型应用、评测、提示工程、去标识化 |
| `ml-systems` | 推理引擎、部署、云上服务（vLLM、TensorRT-LLM、AWS） |
| `healthcare` | 医疗场景的应用 |
| `computer-vision` | 检测、跟踪等视觉任务 |
| `data-science` | 课程里的数据分析和预测模型 |
| `web` | 网站、Web 应用、本站 |

`research/`、`projects/`、`coursework/` 里的条目不会生成单独页面，标题直接链到 GitHub；`notes/` 里的文章会生成自己的页面。

## 写一篇笔记（Notes）

笔记放在 `content/notes/`。文库默认按最新修改倒序，同一篇的中英文合并展示。首页继续用 `homeNote: true` 选择要展示的条目。建议用文件夹形式，图和正文放在一起。

### 构建与维护文库

GitHub Pages 在 Hugo 输出后运行索引脚本。普通 `hugo server` 可用于写稿，直接展示 Hugo 的原始列表。要预览完整目录，请在仓库根目录使用带提交历史的检出版本运行以下命令。

```bash
hugo --gc --minify
python3 tools/notes/library/build.py
python3 -m http.server 1313 --bind 127.0.0.1 --directory public
```

打开 [文库](http://127.0.0.1:1313/notes/?view=library&lang=zh)。每次测试新构建都要先运行 Hugo。索引脚本只读取 Hugo 列表中公开的笔记。修改时间取正文、译文与专属资源最近的 Git 提交时间，显示美国中部时间。全站换样式和例行重建不改变排序。收藏和阅读记录只保存在使用者的浏览器里。

- 新稿未分类时会自动进入“其他笔记”。在 `tools/notes/library/areas.json` 填写主题、类型、双语短标题和检索词，可选附加主题。常用入口和相关阅读也在此配置。
- 在 `collections.json` 用文章目录名和英文锚点编排专题。中文入口按对应章节生成。构建会检查这些引用，修改章节时一并更新。新增自定义交互页时，在 `catalog.py` 处理它的章节地址，并在 `build.py` 登记文章目录外的专属资源。

### 新建文章

```bash
hugo new content notes/precision-vs-recall/index.md   # 按 archetypes/notes.md 生成模板
```

```yaml
---
title: "Precision vs. recall: who pays for each mistake"
date: 2026-11-12
lastmod: 2026-11-20      # 修改后更新；和 date 不是同一天时，页头显示 “updated …”
description: "一句话结论，显示在 Notes 列表里"   # 必填，否则列表里显示的是正文开头
topics: [healthcare]     # 优先从上面 8 个话题里选；新话题也可以，会出现在 /topics/ 总表
draft: false             # 模板默认是 true，正式构建会跳过草稿
---
```

缩写第一次出现时写出全称（中文版写英文全称或中文译名），例如 false positive rate（FPR）；图里用到、正文还没解释的缩写，在图注里解释。

正文可以用：

| 元素 | 写法 | 说明 |
|---|---|---|
| 行内公式 | `$P = \frac{TP}{TP+FP}$` 或 `\(…\)` | 构建时由 KaTeX 渲染，有公式的页面才加载 KaTeX 样式 |
| 独立公式 | 单独几行 `$$ … $$` 或 `\[ … \]` | 太宽时可以左右滑动 |
| 美元金额 | `\$500` | 不加反斜杠的 `$` 会被当成公式 |
| 表格 | 普通 Markdown 表格 | 手机上可以左右滑动；第一列用深色显示，适合当行标题 |
| 重点结论 | `> **Takeaway.** …` | 引用块显示为带色条的提示框 |
| 图 | 单独一行 `![替代文字](fig.svg "图注")` | 图和 `index.md` 放在同一个文件夹。SVG 会直接内联进页面，用 `.fig-svg .f-*` 这些类取色，所以跟随明暗模式；点击放大，手机上可以左右滑动。PNG/JPG 也可以，按普通图片显示 |
| 折叠内容 | `{{< details summary="标题" >}} … {{< /details >}}` | Hugo 自带的短代码，默认收起，点标题展开 |
| 目录 | 自动生成 | 有两个以上 `##`/`###` 标题时，宽屏在正文左侧显示固定目录，窄屏在标题下方折叠 |

### 中英双语的笔记

网站主体是英文；一篇笔记只要在自己的文件夹里多放一个 `index.zh.md`，就变成中英双语：

| 文件 | 作用 |
|---|---|
| `index.md` | 英文正文，地址 `/notes/<slug>/` |
| `index.zh.md` | 中文正文，地址 `/zh/notes/<slug>/`。标题和 `description` 写中文，`date`、`topics` 和英文版保持一致 |
| `fig.svg` / `fig.zh.svg` | 同一张图的英文版和中文版。两份正文里都写 `![…](fig.svg "图注")`，Hugo 会自动取当前语言的那一张；没有 `.zh.svg` 时中文页用英文图 |

有中文版的笔记，标题上方右侧会出现 `English | 中文` 切换。文库可以整体切换语言，也可以展开笔记的摘要进入另一版。页面里还会带 `hreflang`，搜索引擎能把两个版本对应起来。界面上的固定文字（“目录”“更新于”）在 `i18n/en.toml` 和 `i18n/zh.toml`。

两个版本的标题层级顺序一致时，切换里还有第三项“对照”（英文页上写作 Both）：同一篇的英文和中文按段落配对显示，宽屏左右两栏，窄屏一段原文、一段译文交替。配对规则写在 `layouts/_partials/both-languages.html` 开头，要点是：

- 每个小节里，从头按块的类型（段落、列表、表格、引用、代码、图）逐个配对，对不上时再从小节末尾往回配，中间剩下的合成一组。译文想逐段对照，就和原文保持相同的块顺序；只有一个版本有的段落，放在它要补充的那一段后面。
- 两边文字完全相同的内容只显示一次：代码和公式居中显示，没翻译的英文原文显示在英文一侧，引用块里重复的段落也一样。图只显示当前语言的那一张。
- 标题可以写成“原文 / 译文”（比如中文页保留英文问题，再加一句中文）：对照时，它旁边已经有原文，就只显示多出来的那一半。页面标题下面会显示另一个语言的标题。
- 选择记在浏览器里，下一篇笔记按同样的方式打开；点 English 或“中文”回到单语。

公开页面在点“对照”时才去取另一个语言的页面。Vault 和离线预览不能这样取，构建时把译文一起放进页面（`params.embedTranslation`，`tools/vault/build.py` 和 `preview.toml` 会打开它）。

目前只有笔记有中文页。首页、栏目页、话题页只生成英文版（`hugo.toml` 里 `[languages.zh]` 的 `disableKinds`），中文笔记页上的导航、话题标签都指回英文页面。以后要做整站中英切换，不用改结构：给其他内容补上 `.zh.md`，给导航补中文名，再把对应的类型从 `disableKinds` 里去掉。

笔记里的图由 `tools/notes/` 下的脚本生成，一篇笔记一个脚本（只用 Python 标准库）。脚本同时把正文引用的每个数字打印出来，改数据后重新运行，再对照正文：

```bash
python3 tools/notes/precision_vs_recall_figs.py   # 写出 content/notes/precision-vs-recall/*.svg 并打印数字
```

图里除了概览图已有的颜色类，还可以用 `f-alt` / `f-altsoft` / `f-lnalt`（第二种色相，表示错误）和 `f-lnhl1` / `f-lnhl2` / `f-fillhl1` / `f-fillhl2`（高亮色的两个浅色阶，用于有顺序的一组线或色块），定义在 `assets/css/site.css` 的 “Note figures” 一段。

`content/notes/style-check.md` 是一个不公开的样式页（不进列表、不进 sitemap、noindex），地址是 `/notes/style-check/`，包含上面所有元素，改样式时可以在这里检查。

## Vault（密码保护的栏目）

页脚的 Vault 链接通向一个需要密码的双语学习目录。目录正文在仓库外的 `_index.md`，按练习目的链接到两种语言的文章。仓库里保存加密后的页面（`static/vault/`、`static/zh/vault/`）。

新增或修改一篇：在仓库外的源稿文件夹里按 Notes 的写法放一个 `文章名/index.md`（要中文版就再放 `index.zh.md`），然后运行

```bash
STATICRYPT_PASSWORD='密码' python3 tools/vault/build.py /path/to/vault-src
```

脚本用 Hugo 和 Node.js 逐页渲染、加密，再写回 `static/`。局部更新可在命令末尾加 `--only 文章名`，多个文章名用空格隔开。新增文章时，在私有目录正文补上入口，并在文章名旁加 `@index` 重新加密目录。原 Markdown 已丢失的页面可以保留经验证的旧版 HTML，私有源的路径见脚本说明。

插图随页面加密。需要让读者下载完整 Python 实验时，把脚本放在文章目录，然后在正文中使用 `{{< vault-lab "example.py" >}}`。浏览器解锁后能查看或下载源码。迁移前的文章书签通过 `hugo.toml` 的文件映射提供同一份加密 HTML，章节锚点仍然有效。

## 常改的地方

| 想改什么 | 改哪里 |
|---|---|
| 名字下面那行字 | `hugo.toml` 里的 `params.tagline` |
| 导航栏目 | `hugo.toml` 里的 `[[menus.main]]` |
| 邮箱 / Google Scholar | 去掉 `hugo.toml` 里 `email`、`scholar` 两行前面的 `#` |
| 配色 | `hugo.toml` 里的 `palette`：`"next"` 是旧站 NexT 的灰色系（当前），删掉这行就换回青色默认；具体色值在 `assets/css/site.css` 顶部的 token 里 |
| 首屏简短介绍和照片 | `layouts/_partials/home-hero.html`、`static/images/chao-cao.jpg`；比例和取景在 `assets/css/site.css` 的首页样式里 |
| 经历和求职状态 | `content/about.md`：正文直接展示经历；`availability` 字段设置求职提示区的岗位、入职时间和地点 |
| 新增/修改论文 | `data/publications.toml`，主图放 `assets/pubs/` |
| 条目的概览图 | 改 `tools/figs/figures.py` 后运行它，输出到 `assets/figs/` |

## 部署到 www.ccao2679.com

域名在阿里云解析：`www` CNAME 到 `henryvarro666.github.io`，根域名 A 记录指向 GitHub Pages。DNS 不用改。

源码放在 `henryvarro666.github.io` 仓库的 **master** 分支（仓库默认分支）。旧 Hexo 生成的静态站留在 `hexo-archive` 分支。

1. 仓库 Settings → Pages → Build and deployment，把 Source 改成 **GitHub Actions**。Custom domain 保持 `www.ccao2679.com`，勾选 Enforce HTTPS。
   **先改这一步再推源码**：改 Source 不会下线当前网站，等新的构建发布后才替换。
2. 每次 push 到 `master`，Actions 会自动构建并发布，大约一分钟。也可以在 Actions 页手动点 Run workflow。

## 迁移旧博客文章（可选）

Hexo 文章的 front matter（`title`、`date`、`tags`）基本可以直接用：把 `.md` 放进 `content/notes/`，把 `tags:` 改名为 `topics:`，`categories:` 删掉即可。

## 生成离线预览

```bash
hugo --config hugo.toml,preview.toml -d preview
```

输出的是平铺的 `.html` 文件，链接都是相对路径，直接双击 `preview/index.html` 就能看。

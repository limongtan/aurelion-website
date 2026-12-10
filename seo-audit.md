# Aurelion 网站 SEO 审查报告

- 审查日期：2026-12-10
- 范围：仓库 `limongtan/aurelion-website`（`main` 分支，提交 `0d117f7`）的全部 HTML 页面、`robots.txt`、`sitemap.xml`、图片和字体资源
- 目标客户：马来西亚 SME 老板、HR 经理；主要语言是简体中文和英文，其次是马来文

## 审查方法与限制

| 项目 | 做法 |
|---|---|
| 页面标签 | 用脚本逐页提取 title、meta description、canonical、hreflang、Open Graph、robots、H1–H3、图片 alt、结构化数据 |
| 性能 | 本地起静态服务器，用 Playwright + Chromium 以手机视口（390×844）打开 8 个主要页面，记录各类资源下载量、LCP 元素、可见 H1 |
| 关键词 | 统计目标关键词在各页源代码中出现的次数（含 JS 翻译字典） |
| 内部链接 | 检查所有站内 `href` / `src` / `poster` 是否指向存在的文件，**没有发现断链** |
| **线上网站** | **没有检查成功。** 本次云端环境的网络策略不允许访问 `aurelion-earth.com` 和 `www.aurelion-earth.com`（代理返回 403）。所以 HTTP 状态码、www 与非 www 之间的跳转、`/about` 这类无 `.html` 网址、404 页面的实际状态码、缓存与压缩 header 都**没有核实**。报告里凡是涉及线上行为的条目都标了「需线上核实」。 |

本地测得的 LCP 没有限速，绝对数值不代表真实手机网络，只用来找出 LCP 元素是哪一个；资源体积是准确的。

---

## 总览：最重要的 5 项

1. **中文和马来文内容基本不会被 Google 收录**：四种语言用同一个网址、靠 JavaScript 切换，没有独立网址，也没有 hreflang。目前「HRD 课程」「企业 AI 培训」这类中文搜索几乎不可能带来流量。
2. **首页没有 canonical，且 `/` 和 `/index.html` 两个网址并存**；`ai.html`（AI 课程主推页）既没有 canonical 也没有 Open Graph。
3. **几乎没有结构化数据**：只有首页有一段简单的 `Organization`，没有 `LocalBusiness`、`Course`、`FAQPage`。
4. **首页在手机上要下载约 6.5 MB**，其中 3 MB 是背景视频、约 940 KB 是会阻塞渲染的 Google Fonts CSS（加载了思源黑体简体和繁体共 8 个字重）。
5. **关键词缺口**：所有页面都没有出现「AI training」；`hrd-courses.html` 没有出现「leadership training」；页面标题和小标题大多是文案句，没有带搜索词。

---

## 高优先级

### H1. 多语言版本没有独立网址，搜索引擎只能看到英文

- **涉及文件**：`index.html`、`aurelion-insights.html`（翻译字典写在页面内联 JS 里，约 297 KB）；`hrd-courses.html`、`team-performance.html`、`about-aurelion.html`、`partnerships.html`（只有英文）；`ai.html`、`reels.html`（只有英文，没有语言切换）
- **问题**：
  - 首页的 EN / BM / 简体 / 繁体靠 `?lang=` 参数和 `localStorage` 在浏览器里切换。HTML 源代码默认是英文，`<html lang="en">`。
  - 用 Playwright 打开 `/?lang=zh-Hans`：H1 变成中文，但 **`<title>` 和 meta description 仍是英文**。就算 Google 渲染了中文版，搜索结果里显示的也是英文标题。
  - 全站主要页面都没有 `hreflang`，`sitemap.xml` 里也没有任何 `?lang=` 网址，Google 没有途径发现中文版和马来文版。
  - `hrd-courses.html` 等内页的语言菜单把 BM / 简 / 繁 链接到 `index.html?lang=ms#programmes`，也就是这些内页**根本没有中文版或马来文版**，用户会被带回首页。
- **建议**：
  1. 为每种语言生成**独立的静态 HTML**，例如 `/zh/`（简体）、`/zh-hant/`（繁体）、`/ms/`，内页同理（`/zh/hrd-courses.html`、`/zh/ai.html`…）。现有翻译字典可以直接拿来，写一个小脚本在构建或提交前生成，不需要改成框架。
  2. 每个语言版本的 `<html lang>`、`<title>`、meta description、H1、OG 都要是该语言的文字。
  3. 每页 `<head>` 加完整的 hreflang 组（每个版本都列出所有版本，包括自己），并加 `x-default`：
     ```html
     <link rel="alternate" hreflang="en" href="https://www.aurelion-earth.com/hrd-courses.html">
     <link rel="alternate" hreflang="zh-Hans" href="https://www.aurelion-earth.com/zh/hrd-courses.html">
     <link rel="alternate" hreflang="zh-Hant" href="https://www.aurelion-earth.com/zh-hant/hrd-courses.html">
     <link rel="alternate" hreflang="ms" href="https://www.aurelion-earth.com/ms/hrd-courses.html">
     <link rel="alternate" hreflang="x-default" href="https://www.aurelion-earth.com/hrd-courses.html">
     ```
  4. 每个语言版本的 canonical 指向它自己，不要都指向英文版。
  5. 语言菜单改成链接到对应语言的同一页。
  6. 先做**简体中文**的首页、`hrd-courses.html`、`ai.html`，再做马来文，最后繁体。
- **预计效果**：这是本次影响最大的一项。完成后中文和马来文页面才有机会出现在「HRD 课程」「企业 AI 培训」「kursus HRD Corp」等搜索结果中。按目标客户的语言比例，可能带来的自然流量增长大于其余所有项加起来。

### H2. 首页缺 canonical，`/` 与 `/index.html` 重复

- **涉及文件**：`index.html`；以及链接到 `index.html?...` 的 `hrd-courses.html`、`team-performance.html`、`about-aurelion.html`、`partnerships.html`；`contact.html`、`year-end-dinner.html`（canonical 写的是 `/index.html`）
- **问题**：首页没有 `<link rel="canonical">`。内页语言菜单和两个重定向页都指向 `index.html`，于是 `/`、`/index.html`、`/index.html?lang=ms` 等多个网址显示同一内容，排名信号被分散。
- **建议**：首页加 `<link rel="canonical" href="https://www.aurelion-earth.com/">`；站内所有指向 `index.html` 的链接改成 `/`；`contact.html` 和 `year-end-dinner.html` 的 canonical 改成 `https://www.aurelion-earth.com/`。（需线上核实：最好在服务器层把 `/index.html` 301 到 `/`。）
- **预计效果**：首页权重集中到一个网址，品牌词和「HRD Corp training Malaysia」这类首页承接的词排名更稳定。

### H3. `ai.html`（AI 课程主推页）缺 canonical 和 Open Graph

- **涉及文件**：`ai.html`
- **问题**：这是「HRD Corp AI course Malaysia」「AI training Malaysia」最该落地的页面，但没有 canonical，也没有任何 `og:` 标签。在 WhatsApp、Facebook、LinkedIn 分享时没有图片和标题卡片。另外 `<head>` 里 Google Fonts 的 preconnect 写了两次，字体也分两次请求。
- **建议**：
  - 加 `<link rel="canonical" href="https://www.aurelion-earth.com/ai.html">`
  - 加 `og:title`、`og:description`、`og:image`（用绝对网址的 JPG，1200×630）、`og:url`、`og:type=website`、`twitter:card=summary_large_image`
  - 把两个 Google Fonts 请求合并成一个
- **预计效果**：避免重复网址；在 WhatsApp 上分享 AI 课程链接时有完整卡片，点击率明显更高（对马来西亚 B2B 来说 WhatsApp 是主要的转介渠道）。

### H4. Open Graph 图片用了相对网址，分享卡片会坏

- **涉及文件**：`index.html`（`og:image="assets/images/embrace-309.webp"`）、`aurelion-insights.html`（`assets/images/insights-cosmos.webp`）、`partnerships.html`（`assets/images/embrace-201.webp`）
- **问题**：`og:image` 必须是带域名的绝对网址，相对路径在 Facebook 和 WhatsApp 上通常无法显示。此外所有页面都缺 `og:url`、`og:type`、`og:locale`（只有 `website/index.html` 是完整的），图片多数是 WebP，部分旧版客户端预览不出来。
- **建议**：所有 `og:image` 改成 `https://www.aurelion-earth.com/...` 的绝对网址；为主要页面另做 1200×630 的 JPG 分享图；补齐 `og:url`、`og:type`、`og:locale`（中文版用 `zh_MY`，马来文 `ms_MY`，英文 `en_MY`）和 `twitter:card`。可以参考 `website/index.html` 现成的写法。
- **预计效果**：首页被分享时显示正确的图和标题。不直接影响 Google 排名，但影响社交流量和品牌观感。

### H5. 结构化数据几乎没有

- **涉及文件**：`index.html`、`aurelion-insights.html`（只有 `Organization`）；其他页面一个都没有
- **问题**：
  - 现有 `Organization` 缺 `logo`、`description`，`sameAs` 只有 Instagram（Facebook 主页在页脚里已有链接，却没写进去）。
  - 没有 `LocalBusiness` / `ProfessionalService`：本地搜索「corporate training Kuala Lumpur」时 Google 拿不到地址、坐标、营业时间。
  - `hrd-courses.html` 有 9 门课程，却没有 `Course` 标记。
  - `ai.html` 有「Before you ask」常见问题，却没有 `FAQPage` 标记。
- **建议**：
  - 首页：把 `Organization` 升级为 `["Organization","ProfessionalService"]`（或 `EducationalOrganization` + `LocalBusiness`），补 `logo`、`image`、`geo`（Regus Tribeca 的经纬度）、`openingHoursSpecification`、`areaServed: "MY"`、`priceRange`，`sameAs` 加 Facebook 和 Aurelion Insights 的 Instagram。
  - `hrd-courses.html`：用 `ItemList` 包 9 个 `Course`，每个写 `name`（正式课程名）、`description`、`provider`、`inLanguage`（`["en","zh-Hans","ms"]`）、`offers` 或 `hasCourseInstance`（`courseMode: "onsite"`，地点吉隆坡）。
  - `ai.html`：一个 `Course`（Vibe Coding for Beginners / Build with AI）加一个 `FAQPage`。
  - 所有内页加 `BreadcrumbList`。
  - 加完后用 Google Rich Results Test 验证。
- **预计效果**：提高本地搜索和 Google 地图的可见度；课程有机会以课程列表富结果出现；品牌知识面板的信息更完整。

### H6. 首页手机版下载量约 6.5 MB，字体 CSS 阻塞渲染

- **涉及文件**：`index.html`、`aurelion-insights.html`、`website/index.html`
- **实测（手机视口，本地）**：

  | 页面 | HTML | CSS | 字体 | 图片 | 视频 | 合计 |
  |---|---|---|---|---|---|---|
  | `/` | 613 KB | **938 KB** | 244 KB | 1.6 MB | **3.1 MB** | 约 6.5 MB |
  | `/aurelion-insights.html` | 411 KB | 938 KB | 199 KB | 1.6 MB | 0 | 约 3.1 MB |
  | `/website/` | 382 KB | 502 KB | **1.46 MB** | 812 KB | 0 | 约 3.3 MB |
  | `/hrd-courses.html` | 76 KB | 12 KB | 60 KB | 564 KB | 0 | 约 0.7 MB |

- **问题**：
  1. 首页的 Google Fonts 请求同时加载 Noto Sans SC 和 Noto Sans TC，各 4 个字重。返回的 CSS 本身就有约 940 KB（大量 `unicode-range` 切片），而且是**阻塞渲染**的样式表，英文访客也要下载。
  2. 首页背景视频 `assets/video/horizon-2026.mp4`（3.0 MB）在手机上也会被 JS 加载播放。
  3. `index.html` 本身 555 KB：内联 JS 约 297 KB（四种语言的完整字典，访客只用得到一种）、内联 CSS 约 162 KB。
  4. `website/index.html` 加载了约 1.46 MB 字体。
- **建议**：
  - 中文字体只在中文页面加载：完成 H1 后，`/zh/` 页面只请求 Noto Sans SC，`/zh-hant/` 只请求 TC，英文和马来文页面都不请求。字重减到 2 个（如 400、700）。
  - 或者中文改用系统字体栈（`"PingFang SC","Microsoft YaHei","Noto Sans SC",sans-serif`），完全不下载网络字体。
  - 背景视频：手机屏幕或用户开启省流量（`navigator.connection.saveData`）时只显示 poster 图；或重新压一个 720p、1 MB 以内的版本。
  - 拆出语言字典：每种语言的静态页只内联自己的文字（H1 做完自然就解决了）。
  - `website/index.html`：检查字体请求，删去用不到的字体和字重。
- **预计效果**：首页手机下载量可降到 1.5 MB 以内，首屏渲染明显加快，改善 Core Web Vitals（LCP、INP）。这是 Google 的排名因素之一，也直接影响跳出率。

---

## 中优先级

### M1. 关键词覆盖不足

- **涉及文件**：`hrd-courses.html`、`ai.html`、`team-performance.html`、`index.html`
- **实测（源代码中出现次数）**：

  | 关键词 | index | hrd-courses | ai | team-performance |
  |---|---|---|---|---|
  | HRD Corp claimable | 25 | 16 | 5 | 3 |
  | AI training | **0** | **0** | **0** | **0** |
  | AI course | 9 | **0** | 4 | 0 |
  | leadership training | 3 | **0** | 0 | 0 |
  | corporate training | 0 | 0 | 0 | 0 |
  | 企业培训 / AI 培训 | 1 / **0** | — | — | — |
  | HRD 课程 | 2（仅在 JS 字典中） | — | — | — |
  | latihan AI / latihan korporat | 0 / 0 | — | — | — |

- **问题**：
  - 「HRD Corp claimable」覆盖得很好，但「AI training Malaysia」「corporate training」「leadership training Malaysia」几乎没有。
  - `hrd-courses.html` 的 H3 全是文案句（如「Practise the conversation you’ve been avoiding.」），没有课程名和搜索词。
  - 中文和马来文关键词只存在于首页 JS 字典里，搜索引擎看不到（见 H1）。
  - 课程名称不统一：`hrd-courses.html` 写「Build with AI」，`ai.html` 写「Vibe Coding for Beginners」，用户和 Google 都不容易把两者对上。
- **建议**：
  - 标题改写示例（保留品牌语气，但带上搜索词）：
    - `hrd-courses.html`：`HRD Corp Claimable Courses Malaysia: AI, Leadership & Team Training | Aurelion`
    - `ai.html`：`HRD Corp Claimable AI Course in Malaysia: Vibe Coding for Beginners | Aurelion`
    - `team-performance.html`：`Team Building & Leadership Training with LPI, HRD Corp Claimable | Aurelion`
    - 首页：`Aurelion: HRD Corp Claimable Corporate Training & AI Courses in Kuala Lumpur`
  - 每个课程卡片：在文案 H3 前或下方加一行正式课程名（如「Build with AI (Vibe Coding for Beginners), 2 days, HRD Corp claimable」），并统一两个页面对同一门课的叫法。
  - 中文页（做完 H1 后）的标题和 H1 自然带入：「HRD Corp 可申请课程」「企业 AI 培训」「AI 课程 马来西亚」「领导力培训」「团队建设」「吉隆坡」。马来文页带入：「kursus HRD Corp boleh tuntut」「latihan AI untuk syarikat」「latihan kepimpinan」「team building Kuala Lumpur」。
  - 注意：马来西亚华人常写「HRD 课程」「HRDF 课程」「HRDC」，中文页可以自然地提到一两次这些俗称。
- **预计效果**：英文页面开始承接「AI training Malaysia」「leadership training Malaysia」等目前完全没覆盖的词；配合 H1 后中文和马来文页面也能承接本地词。

### M2. 重定向页的写法不是最优

- **涉及文件**：`about.html`、`programs.html`、`lpi.html`、`teams.html`、`contact.html`、`year-end-dinner.html`
- **现状**：每页都有 `meta refresh 0` + JS `location.replace` + `noindex` + canonical + 可点击链接。这在纯静态托管下已经算合理：Google 会把 0 秒的 meta refresh 视同永久重定向。
- **问题**：
  - `noindex` 和 canonical 同时出现是**互相矛盾的信号**（一个说「别收录」，一个说「请把权重给目标页」）。
  - 返回的是 200 而不是 301（需线上核实），旧网址积累的外链权重传递不如 301 可靠。
  - `contact.html`、`year-end-dinner.html` 指向 `index.html` 而不是 `/`。
  - 这些页面没有 `<meta name="viewport">`，手机上显示会很小（只闪一下，问题不大）。
- **建议**：
  1. 最好的做法是服务器层 301。README 说站点是 Railway 上的静态 Caddy 服务：如果 Railway 的构建方式支持仓库里的 `Caddyfile`，加入：
     ```
     redir /about.html /about-aurelion.html 301
     redir /programs.html /hrd-courses.html 301
     redir /teams.html /hrd-courses.html 301
     redir /lpi.html /team-performance.html 301
     redir /contact.html /#contact 301
     redir /year-end-dinner.html / 301
     redir /index.html / 301
     ```
     （需先确认 Railway 当前用的是哪种构建器、是否会读取自定义 Caddyfile，再上线。）
  2. 如果继续用 HTML 重定向页：**删掉 `noindex`**，保留 canonical + meta refresh，并把 `contact.html` 和 `year-end-dinner.html` 的目标改成 `/`。
- **预计效果**：旧网址（包括可能存在的外链、旧名片和旧海报上的二维码）的权重完整转到新页面。

### M3. `sitemap.xml` 不完整且不一致

- **涉及文件**：`sitemap.xml`、`robots.txt`
- **问题**：
  - 漏掉了：`fables/` 下 18 个故事页；`vibe-coding/zh/`、`vibe-coding/ms/` 两个语言首页；`vibe-coding/` 下的 `setup`、`prompts`、`systems`、`golive`、`videos`、`effects`、`example`、`graphify`、`reel-prompt` 及其中文和马来文版本。
  - 部分条目有 `lastmod` 和 `priority`，部分没有；所有 `lastmod` 都是同一天，Google 会因此忽略 `lastmod`。
  - 没有用 `xhtml:link` 标注语言版本。
- **建议**：
  - 用一个脚本从文件列表生成 sitemap（排除 `noindex` 的页面和重定向页），`lastmod` 取每个文件最后一次 git 提交的日期。
  - 删掉 `priority`（Google 不使用）。
  - 做完 H1 后，为每个网址加 `xhtml:link rel="alternate" hreflang=...`。
  - 到 Google Search Console 提交 sitemap，并查看「网页索引」报告。
- **预计效果**：新页面更快被发现和收录；Search Console 的数据更干净。

### M4. www 与非 www 域名混用

- **涉及文件**：`fables/*.html`、`reels.html`、`stories.html`（`og:image` 用 `https://aurelion-earth.com/...`）；`index.html`（链接写 `https://www.aurelion-earth.com/...`）；`robots.txt`、`sitemap.xml`、各页 canonical（都用 `www`）
- **问题**：任务说明里给的网址是 `https://aurelion-earth.com/`，但 canonical 和 sitemap 全部用 `www`。如果两个域名都返回 200 而不是一个 301 到另一个，就会出现整站重复（需线上核实）。
- **建议**：确定一个主域名（站内已经大量使用 `www`，建议就用 `www`）；在 Railway 或 DNS 层让另一个 301 过去；把 `fables/`、`reels.html`、`stories.html` 里的非 www 网址统一改成 `www`；在 Search Console 用「网域」资源同时验证两者。
- **预计效果**：避免整站重复内容，排名信号集中到一个域名。

### M5. `aurelion-insights.html` 与首页高度重复

- **涉及文件**：`aurelion-insights.html`、`index.html`
- **问题**：两个文件逐行相似度约 77%，是同一套单页应用代码，只是默认路由不同；源代码里都有 4 个 H1（各「路由」区块各一个），也都有同样的 `Organization` 结构化数据。另外首页导航里「Aurelion Insights」链接到的是子域名 `insights.aurelion-earth.com`，而 sitemap 列的是 `aurelion-insights.html`，等于同一主题有两个地方竞争。
- **建议**：确定 Insights 的正式网址：
  - 如果正式网址是子域名，就让 `aurelion-insights.html` 301 到子域名（或加指向子域名的 canonical），并从 sitemap 移除；
  - 如果正式网址是本站页面，就把它精简成只含 Insights 内容的独立页面，源代码中只保留一个 H1。
- **预计效果**：消除重复内容，Insights 相关词集中到一个网址。

### M6. 一个 HTML 里有多个 H1

- **涉及文件**：`index.html`（源代码 4 个 H1）、`aurelion-insights.html`（4 个）
- **问题**：单页应用把多个「路由」写在同一个 HTML 里，各有 H1，用 JS 隐藏。Google 读到的是全部 4 个，页面主题被稀释（首页源代码第一个 H1 甚至是「Evolve Beyond」）。
- **建议**：首页源代码只保留一个 H1（「AI-ready teams. Human-strong leaders.」，最好带上「HRD Corp claimable training」之类的词），其余路由的标题降为 H2；能拆成独立页面的路由就拆出来。
- **预计效果**：页面主题更清楚，首页更容易承接核心词。

### M7. 课程没有各自的网址

- **涉及文件**：`hrd-courses.html`、`index.html`（`?course=` 参数打开弹窗）
- **问题**：9 门课全部挤在一页，详情在弹窗里（源代码里还有一个空的 `<h2>`）。像「Build with AI」「Presence in the New Era (AI 媒体内容)」「Team Build X」这些课程，没有可以单独排名、单独分享的网址。
- **建议**：先为最重要的 2 到 3 门课建独立页面（例如 `/courses/build-with-ai.html`、`/courses/team-build-x.html`），内容写清楚：课程大纲、天数、人数、HRD Corp 申请步骤、常见问题，并配 `Course` 结构化数据。`ai.html` 可以直接作为「Build with AI」的课程页。
- **预计效果**：每门课都能针对自己的长尾词排名（如「HRD Corp claimable AI course 2 days」「team building HRDC claimable KL」）。

### M8. `vibe-coding/` 多语言标记不完整

- **涉及文件**：`vibe-coding/**/*.html`
- **问题**：这部分已经是独立网址 + hreflang，做法是对的，但：
  - 中文页 `lang="zh"`、hreflang `zh`，内容其实是简体，应该标 `zh-Hans`；
  - 没有 `x-default`；
  - 所有页面都没有 canonical 和 OG；
  - 约 20 个页面没有 meta description（如 `setup`、`prompts`、`systems`、`golive`、`videos`、`effects`、`example`，以及它们的中文版和马来文版）；
  - `graphify.html`、`reel-prompt.html` 没有 hreflang。
- **建议**：hreflang 改为 `zh-Hans`，加 `x-default` 指向英文版；补 canonical 和 meta description。这部分可以作为主站做 H1 时的样板。
- **预计效果**：这批教学页面在中文和马来文搜索中排得更准确，也为主站积累「AI 课程」「vibe coding」相关的长尾流量。

---

## 低优先级

### L1. 图片 alt 文本

- **涉及文件**：`team-performance.html`（17 张图里 16 张 `alt=""`）、`hrd-courses.html`（26 张里 19 张）、`reels.html`（78 张里 75 张）、`stories.html`（20 张全部为空）、`website/index.html`（63 张里 29 张）
- **问题**：装饰图（背景、HRD Corp 小图标）用空 alt 是对的。但有些是**内容图片**也写了空 alt，例如 `team-performance.html` 的 5 张 LPI 性格图（`lpi-openness.webp` 等）、`reels.html` 的作品截图、`stories.html` 的故事封面。
- **建议**：给内容图片写简短描述，如 `alt="LPI Openness 性格类型插画"`、`alt="AI 制作的等距风格 Instagram reel 截图"`。中文版页面写中文 alt。
- **预计效果**：Google 图片搜索带来少量流量，无障碍体验更好。

### L2. 图片格式与尺寸

- **涉及文件**：`assets/stories/**/*.jpg`（大量 400–530 KB 的 JPG）、`assets/year-end-dinner-poster.png`（677 KB）、`index.html`（16 张图片没有 `width`/`height`）、`website/index.html`（29 张没有尺寸）
- **建议**：故事插图转成 WebP 或 AVIF，宽度控制在实际显示宽度的 2 倍以内，预计每张能降到 100–150 KB；海报 PNG 转 WebP；缺尺寸的图片补上 `width`/`height`，避免布局偏移（CLS）。主要页面的首屏图已经用了 WebP 并设了 `fetchpriority`，这部分做得不错。
- **预计效果**：故事页加载更快，CLS 改善。

### L3. 404 页面

- **涉及文件**：`404.html`
- **现状**：做得很好：`noindex`、有清楚的说明、链接到 HRD 课程、首页和 WhatsApp，资源都用绝对路径。
- **建议**：确认服务器对不存在的网址返回的是 **404 状态码**而不是 200（需线上核实，Railway 的静态服务不一定自动使用 `404.html`）。可以加上 BM 和中文的一句话提示。
- **预计效果**：避免「软 404」被 Google 收录。

### L4. 其他小项

- `robots.txt` 只屏蔽了 `vibe-coding/graphify-out/`，`website/graphify-out/`（同类的内部 JSON 和报告文件）没有屏蔽，建议一并加上。`website/demos/`、`website/fusion/`、`website/regional/` 共 121 个示范页都已正确设为 `noindex`，不需要改。
- `website/fusion/` 里的示范页从 `images.unsplash.com` 直接引用图片（已 `noindex`，不影响 SEO，但外部图片可能失效，也会拖慢速度）。
- `fables/` 的 meta description 只有一句话（约 26 个字符），建议写到 100–150 个字符，并加 canonical。
- `stories.html` 的 meta description 只有 53 个字符，可以补充。
- `about-aurelion.html` 的标题「About Aurelion | Build for the Unknown」可以带上地点和业务，如「About Aurelion: Corporate Training & AI Team in Kuala Lumpur」。
- 重定向页和 `404.html` 缺 meta description：重定向页不需要；404 也不需要。

---

## 建议的执行顺序

| 步骤 | 内容 | 工作量 | 对应条目 |
|---|---|---|---|
| 1 | 快速修复：首页 canonical、`ai.html` canonical 和 OG、所有 `og:image` 改绝对网址、重定向页去掉 `noindex` | 小（1–2 小时） | H2、H3、H4、M2 |
| 2 | 结构化数据：`ProfessionalService`、`Course`、`FAQPage`、`BreadcrumbList` | 小到中 | H5 |
| 3 | 标题、描述、课程名称改写，统一课程叫法 | 小 | M1 |
| 4 | 字体按语言加载、手机端不播背景视频 | 中 | H6 |
| 5 | 简体中文静态页（首页、HRD 课程、AI 课程）+ hreflang + sitemap 生成脚本 | 中到大 | H1、M3 |
| 6 | 马来文页、繁体页；重点课程独立页 | 大 | H1、M7 |
| 7 | 线上核实：www 跳转、301、404 状态码；提交 Search Console | 小 | M2、M4、L3 |

**上线前提醒**：`main` 分支会自动部署到 Railway。建议所有修改先在独立分支完成，本地用 Playwright 检查，再由你决定何时合并。

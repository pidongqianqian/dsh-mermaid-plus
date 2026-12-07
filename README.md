# dsh-mermaid-plus

[![npm version](https://img.shields.io/npm/v/dsh-mermaid-plus.svg)](https://www.npmjs.com/package/dsh-mermaid-plus)
[![license](https://img.shields.io/npm/l/dsh-mermaid-plus.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.2.0--rc.2-4b5563)](https://github.com/deepseek-ai/DeepSeek-Harness)
[![install](https://img.shields.io/badge/dsh%20plugin%20add-dsh--mermaid--plus-5b8def)](#install)

Mermaid diagrams for [DeepSeek Harness](https://github.com/deepseek-ai/DeepSeek-Harness) — rendered **automatically as diagrams appear** by default, with an on-demand mode for when a layout pass per diagram is not worth it.

**Configure it in Settings → General.** Two rows belong to this plugin: *Mermaid diagrams* picks when a diagram renders (on demand · when visible · always) and *Diagram layout* picks the engine (compact ELK · standard dagre). Defaults: always, compact.

![The plugin's two rows in Settings → General: Mermaid diagrams and Diagram layout](https://raw.githubusercontent.com/pidongqianqian/dsh-mermaid-plus/main/docs/settings.png)

[中文说明](#中文说明)

---

## Screenshots

A rendered diagram in its card. The header switches to the source, copies it, or opens the diagram fullscreen:

![A mermaid card with a rendered diagram, and Code, Copy and Expand controls](https://raw.githubusercontent.com/pidongqianqian/dsh-mermaid-plus/main/docs/card.png)

Fullscreen viewer, light and dark. The sheet is painted with the palette the diagram was rendered for, so labels stay readable in both themes — the bug that started this viewer was black text on a dark backdrop:

![Fullscreen mermaid viewer on a light sheet](https://raw.githubusercontent.com/pidongqianqian/dsh-mermaid-plus/main/docs/viewer-light.png)

![Fullscreen mermaid viewer on a dark sheet](https://raw.githubusercontent.com/pidongqianqian/dsh-mermaid-plus/main/docs/viewer-dark.png)

### The same diagram, two layout engines

In a conversation column, width is what breaks a diagram: a wide graph has to be panned,
a narrow one just scrolls with the page. ELK is the default; *Settings → General →
Diagram layout* switches to dagre.

| dagre (standard) | ELK (compact, default) |
|---|---|
| ![The architecture diagram laid out by dagre, 1956 px wide](https://raw.githubusercontent.com/pidongqianqian/dsh-mermaid-plus/main/docs/layout-dagre.png) | ![The same architecture diagram laid out by ELK, 1249 px wide](https://raw.githubusercontent.com/pidongqianqian/dsh-mermaid-plus/main/docs/layout-elk.png) |
| 1956 × 1624 px | **1249 × 1833 px** (−36% width) |

Measured on the corpus in [`test/bench/`](test/bench/): ELK costs 0–17 ms per diagram
(and is faster on the 150-node case) while cutting the width of wide diagrams by up
to 79%. See [`test/bench/results.md`](test/bench/results.md).

## What it does

A fenced ` ```mermaid ` block in the conversation (or in a Markdown file preview) becomes a card:

- **Compact layout by default** — diagrams are layered with ELK, Mermaid's compact
  engine. On the benchmark corpus it cuts the width of wide diagrams by up to 79%
  (35–50% on a typical wide graph) at a cost of 0–17 ms per diagram; *Settings →
  General → Diagram layout*
  switches to the standard dagre layout, and switching re-draws the diagrams already
  on screen.
- **When visible** — a diagram renders the first time its card scrolls into view. The 5.7 MB Mermaid runtime loads then, not at page load, so a transcript nobody scrolls costs nothing.
- **On demand** — the source stays visible and a `Diagram` button waits in the card header; nothing is downloaded or laid out until you press it.
- **Always (default)** — renders as soon as the block appears (the classic behaviour).

Every rendered diagram can be **zoomed in place** — Ctrl/⌘ + wheel zooms around the pointer (10%–800%), drag pans, and a bare wheel still scrolls the page — or opened **fullscreen**, which is the point: a wide flowchart squeezed into the message column is unreadable, while the same diagram at natural size is fine.

## Features

- Renders `mermaid`, `mermaidjs`, `mmd` and unlabelled blocks that start with a diagram keyword.
- Supports the diagram types the bundled Mermaid build ships: `flowchart`/`graph`, `sequenceDiagram`, `classDiagram`, `stateDiagram`, `erDiagram`, `gantt`, `pie`, `mindmap`, `journey`, `timeline`, `quadrantChart`, `xychart`, `gitGraph`, `requirementDiagram`, `C4`, `block-beta`, `packet-beta`, `sankey-beta`, `kanban`, `architecture-beta`, and more.
- **Theme-aware**: diagram colours are derived from the app's live design tokens, and a palette change re-renders only the diagrams you are looking at.
- **Streaming-safe**: a block is handed to Mermaid only after its source settles. If a pause still hands over a truncated fence, the failure is retried quietly and the settled source renders on its own — no click needed.
- **Cached**: a rendered diagram is kept by source + palette + layout engine, so switching between Code and Diagram, or reopening the viewer, costs nothing.
- **Copy**: the card header copies the fence source, replacing the code block's own toolbar when the card replaces it.
- **Coexists with other renderers**: a block another Mermaid renderer already claimed, and its error echo, are left alone.
- **Takes over the code-block frame, not the transcript**: the card replaces the application's frame, keeps its syntax-highlighted body, and puts the frame back on unmount.
- **Fullscreen viewer**: wheel zoom, drag to pan, double-click to fit, `Esc` to close, focus-trapped dialog, restores focus and page scrolling.
- **In-card zoom and pan**: Ctrl/⌘ + wheel zooms around the pointer (10%–800%) and dragging pans; a bare wheel is left to the page, so passing over a diagram never traps the scroll of someone reading.
- **Export**: SVG and PNG from the viewer toolbar. The SVG carries its own namespace and size; the PNG is rasterized locally with the theme background, its long edge capped at 8192 px.
- Falls back to the visible source with a short error line when a diagram does not parse.
- Unmounting restores every code block to its original place in the transcript.

## Settings

*Settings → General* has two rows owned by this plugin — the same rows shown at the
top of this page:

| Row | Values | Default |
|---|---|---|
| **Mermaid diagrams** | On demand · When visible · Always | Always |
| **Diagram layout** | Compact (ELK) · Standard (dagre) | Compact |

## Benchmarks

[`test/bench/`](test/bench/) is a reproducible benchmark (nine diagrams, real Chrome
over CDP with the real clock) used to choose the layout default and to re-check an
upgrade. Results: [`test/bench/results.md`](test/bench/results.md).

## Install

```sh
dsh plugin --profile <profile> add dsh-mermaid-plus
```

Or install it from a catalog in **Settings → Plugins → Marketplace** (see the [DSH 1024Store](https://github.com/imsai-sh/awesome-deepseek-harness-plugins) listing). Restart the app or reload the page afterwards.

The Mermaid runtime is **bundled** with the package (`vendor/mermaid.esm.min.mjs`, Mermaid 12.4.1) and served from the plugin's own Host route, so rendering works offline and no CDN is contacted. The fullscreen viewer and card never send diagram source anywhere.

## Settings

**Settings → General → Mermaid diagrams** offers the three modes. The choice is stored per page origin and is namespaced by package name, so it never collides with another diagram plugin.

## Compatibility

- Built and verified against DSH `0.2.0-rc.2`; last checked on Desktop `2.0.21-next` (code-block DOM `div.md-code-block > [data-code-block-content] > pre`).
- DSH is a developer preview: client plugin contracts, slot keys, and rendered Markdown can change between releases. This plugin decorates the rendered `<pre><code>` output, which is the part most likely to shift; if a release breaks it, the cards simply stop appearing and the code blocks stay intact.
- Requires a browser or Electron renderer with `IntersectionObserver` (used only in "when visible" mode) and `DOMParser`.

## How it works

- **Host half** (`index.js`) mounts one prefix route that serves the vendored Mermaid ES module. The route is derived from the package name (`/x-dsh-mermaid-plus`), so two diagram plugins can coexist.
- **Browser half** (`client.js`) is a normal DSH client bundle: it registers a root-scoped occupant on `shell.overlay` (which exists before any session), plus a status row and the settings row. It never imports Harness client packages and never touches the model's context.
- Because the shipped Markdown renderer exposes no code-block extension point, the browser half decorates the rendered output: it moves a mermaid `<pre>` into a card it owns, and puts it back on unmount. The original DOM node is preserved, so the transcript, copy, and select all keep working.

## Troubleshooting

The browser half reports lifecycle events to its Host half, which appends them to a bounded log:

```
<os tmp>/dsh-mermaid-plus/report.json
```

It records lifecycle events only — `start`, `apply-ok`, `apply-throw`, `adopted`, `render-ok`, `render-error`, `blocks-unmatched` — with counts, not document text: no diagram source, no file contents, no paths beyond the plugin's own. If diagrams stop appearing, that file plus the browser console (a failed import) usually identifies the cause.

## Development

The plugin has no build step for its own code: `index.js` and `client.js` run as they are. Only `vendor/mermaid.esm.min.mjs` is generated, and only when the bundled Mermaid version changes.

```sh
npm install                 # mermaid 12.4.1, esbuild, jsdom
node build.mjs              # rebuild vendor/mermaid.esm.min.mjs
node test/run.mjs           # host route, real cordis mount, jsdom browser-half behaviour
node test/serve-e2e.mjs     # then open http://127.0.0.1:8732/ for 35 real-browser cases
node tools/doctor.mjs       # activation, install mode, last browser events
node tools/dev-sync.mjs     # copy this checkout over an npm-installed copy
```

[`docs/development.md`](docs/development.md) covers the debug loop, what each symptom means, and the release flow.

## License

## Contributing

The plugin is intentionally small: two JavaScript files, no runtime dependencies,
no build step for its own code. Bug reports with a minimal diagram source and
contributions of any size are welcome.

- [`CONTRIBUTING.md`](CONTRIBUTING.md) — setup, the test loop, where each change goes, PR expectations.
- [`docs/development.md`](docs/development.md) — the debug loop, what each symptom means, release flow.
- [`CHANGELOG.md`](CHANGELOG.md) — what changed and why.
- [`SECURITY.md`](SECURITY.md) — private vulnerability reporting.

Credits: **Dunianggg** (pull request #1 — coexistence, the code-block frame,
`suppressErrorRendering`) and **Songyanglin-curious** (the Mermaid 12 / ELK fork —
the ELK direction, render-validity guards, cache versioning, the Windows build fix)
are recorded in [`CREDITS.md`](https://github.com/pidongqianqian/dsh-mermaid-plus/blob/main/CREDITS.md).

Wanted, with a working prototype in a community fork:

- **Compact layout (ELK)** — Mermaid 12's ELK layout makes wide diagrams like the architecture sample dramatically more readable; it costs runtime size and a license notice, so it needs a design (a setting, or automatic by diagram size) before it lands.
- **Diagram export** — SVG and PNG from the viewer, with the theme background baked in.
- **More browser fixtures** — one case per diagram type keeps the decoration layer honest across DSH upgrades.

See [issue #2](https://github.com/pidongqianqian/dsh-mermaid-plus/issues/2) for the invitation and the review notes.

## License

MIT. The bundle also carries Mermaid (MIT) and its layout engine ELK (EPL-2.0);
see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) and `vendor/*.LICENSE`.

---

## 中文说明

把对话（以及 Markdown 预览）里的 ` ```mermaid ` 代码块渲染成图表卡片。

**配置在 设置 → 通用**。有本插件自己的两行：「Mermaid 图表」决定什么时候渲染（手动 · 滚动可见 · 立即），「图表布局」决定布局引擎（紧凑 ELK · 标准 dagre）。默认是「立即 + 紧凑」。

**默认「立即」**：发现图表后自动加载 Mermaid（约 5.7 MB），源码稳定后自动渲染。也可选择「滚动可见」（卡片进入视口才渲染）或「手动」（点击「图形」才渲染）。已保存的模式选择会继续保留。

**默认使用 ELK 紧凑布局**。同一张架构图，标准布局（dagre）宽 1956 px，ELK 宽 1249 px（−36%）；在基准里宽图最多收窄 79%（常见宽图约 35–50%），代价是每张图多 0–17 ms。设置里可以切回标准布局，切换会立刻重绘已经显示的图——数据见 `test/bench/results.md`。

渲染后的图表可以**全屏放大**：滚轮缩放、拖动平移、双击适应窗口、`Esc` 关闭；全屏只克隆已有 SVG，不会重新渲染。

其他特性：

- 配色取自应用当前的 `--dsw-*` 设计令牌，明暗主题各自适配；主题切换只重绘你正在看的图。
- 流式输出期间不会渲染半截源码。
- 渲染结果按「配色 + 源码 + 布局引擎」缓存，切换「代码/图形」或重开全屏都是零成本。
- 卡片头部可以**复制源码**；当卡片取代应用自己的代码块框时，语言栏与复制按钮的职责由卡片承担。
- **卡片内即可缩放平移**：`Ctrl/⌘ + 滚轮`以指针为中心缩放（10%–800%），拖拽平移；普通滚轮仍滚动页面，经过图表不会误触。
- **导出**：全屏查看器工具栏提供 SVG / PNG。SVG 带命名空间与显式尺寸；PNG 在本地栅格化并填充当前主题背景，长边上限 8192 像素。
- 与其它 Mermaid 渲染器共存：被别的渲染器标记过的块、以及它失败时回显的源码，都不会被重复接管。
- 解析失败时保留源码并给一行错误提示；ELK 排不出来的图会自动用 dagre 重试一次。
- 卸载时把每个代码块（连同应用原来的代码框）放回原位，不破坏对话内容。

两个设置在 **设置 → 通用**：

| 行 | 选项 | 默认 |
|---|---|---|
| **Mermaid 图表** | 手动 · 滚动可见 · 立即 | 立即 |
| **图表布局** | 紧凑（ELK） · 标准（dagre） | 紧凑 |

Mermaid 运行时随包内置（12.4.1），由插件自己的 Host 路由提供，**不访问 CDN、离线可用**，图表源码不会发往任何地方。

其中 ELK 布局引擎以 EPL-2.0 随包分发（插件自身仍是 MIT），许可证与来源见 [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md)。

兼容 DSH `0.2.0-rc.2`（桌面版已在 2.0.21-next 上验证）。DSH 处于开发者预览阶段，客户端插件契约可能变化；本插件装饰渲染后的 `<pre><code>`，是最容易受影响的一层——若某次升级后卡片不再出现，代码块本身仍然完好。

排障：浏览器半侧会把生命周期事件报告给 Host，写入 `<系统临时目录>/dsh-mermaid-plus/report.json`（`start` / `adopted` / `render-ok` / `render-error` / `apply-ok` / `apply-throw`）。

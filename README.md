> ⚠️ **本仓库已退役（deprecated）。** Pro 的「按一下观照」能力已并入 [guanzhao-mode-ask](https://github.com/ichuifeng/guanzhao-mode-ask) v2.0.0（`/guanzhao` 命令 +「观照」按钮都在那里）。请改装原版；本仓库保留存档，不再更新。

# 观照模式追问器 Pro · GuanZhao Mode Asker Pro

**按一下，观照一段文本或上一条 AI 回复。**

用三问把一段文本的「隐形立场」照出来：它站在什么价值立场上说话、把什么当成了不言自明的前提、谁从这前提里受益。**只做追问，不下真/假结论，不给解决方案。**

## 为什么需要 Pro

原版 [`guanzhao-mode-ask`](https://github.com/ichuifeng/guanzhao-mode-ask) 是「内容」——一段可粘贴、跨 harness 的三问提示词，靠用户说「观照一下」触发。

但当你把思考外包给智能体，真正需要被照见的对象，往往就是**智能体自己输出的那段话**。Pro 把这个动作从「复制粘贴 + 说观照一下」三步，压缩成「按一下」：

- 在 DSH web 界面点 composer 下方的**「观照」按钮** → 观照**输入框里的文本**（草稿为空则观照上一条 AI 回复）；
- 或输入 `/guanzhao` → 自动观照**上一条 AI 回复**；
- 或输入 `/guanzhao 文本` → 观照**你指定的文本**。

> 「观照」按钮仅 **web 界面**（Explore → DeepSeek 官方网页）可见；iOS App 原生界面不渲染插件界面，请用 `/guanzhao` 命令。

## 与 guanzhao-mode-ask 的关系

| | guanzhao-mode-ask（原版） | guanzhao-mode-ask-pro（本仓库） |
| --- | --- | --- |
| 定位 | 内容：跨 harness 的提示词 | 体验：DSH 里的「按一下」 |
| 触发 | 说「观照一下：<文本>」 | web 界面点「观照」按钮，或 `/guanzhao` 命令（留空观照上一条 AI 回复） |
| 三问内核 | CORE 的 source of truth | 从原版同步 CORE |

两者是**独立产品**：原版已发布、已收录，不因 Pro 而改动；Pro 是全新的 DSH 插件。

## 与 Ultra 的分工

三问观照由 **Pro 独占**（`/guanzhao` 命令 + web「观照」按钮）；「悟V9.0 深照 / 完整七层」由 **Ultra（[guanzhao-mode-ask-ultra](https://github.com/ichuifeng/guanzhao-mode-ask-ultra)）** 提供（`/shenzhao` +「深照」按钮）。两者分工明确、**可同时安装，互不冲突**。

## 三问内核的同步（方案 A）

三问 CORE 的 source of truth 在 [`guanzhao-mode-ask/tools/sync.mjs`](https://github.com/ichuifeng/guanzhao-mode-ask/blob/main/tools/sync.mjs) 的 `CORE` 常量里。本仓库 `tools/sync.mjs` 从那里提取 CORE，生成 `dsh-plugin/index.js`：

```bash
node tools/sync.mjs
```

改三问措辞只改原版的 `CORE`，然后在本仓库跑一次同步即可，两处不漂移。

## 怎么装

装好后输入 `/guanzhao`（留空观照上一条 AI 回复）即用；web 界面还会多一个「观照」按钮。

### 方式一：「发现」索引（推荐）

在 DSH → 发现 → 添加索引源，贴入下面的 URL，然后搜索 `guanzhao`：

- **公共索引**（社区精选，本插件 PR 合并后约 1 天生效）：
  `https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json`
- **私人索引**（本仓库，立即可用）：
  `https://raw.githubusercontent.com/ichuifeng/guanzhao-mode-ask-pro/main/docs/index.json`

### 方式二：npm

已发布到 npm：`dsh-guanzhao-mode-ask-pro`（latest 0.1.2）。可在 DSH 插件页按包名搜索安装。

### 方式三：本地目录（开发者）

DSH → Plugins → Add plugin → 选本仓库 `dsh-plugin/` 目录。

## 仓库内容

| 路径 | 说明 |
| --- | --- |
| `dsh-plugin/` | DSH 插件包（bundle，含 `/guanzhao` 命令 + web 界面「观照」按钮） |
| `tools/sync.mjs` | 从 guanzhao-mode-ask 同步 CORE，生成 `dsh-plugin/index.js` |

## 边界与限制

- 这是一段提示词 + 一个命令，不是事实核查器，也不替你选边站；它照「站在哪」，不判「对不对」。
- 输出质量取决于模型；「受益方」等判断可能是推断。
- 插件不联网、不读写文件、不收集数据。

## License

MIT

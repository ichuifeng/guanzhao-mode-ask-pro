# 观照模式追问器 Pro（DSH 插件）

按一下（web 界面点「观照」按钮，或输入 `/guanzhao` 命令），观照一段文本或上一条 AI 回复。

## 它做什么

安装后，DSH 增加两种触发方式：

1. **「观照」按钮**：web 界面的 composer 下方多一个「观照」按钮，点一下 = 观照**输入框里的文本**（草稿为空则观照上一条 AI 回复）。
2. **`/guanzhao` 命令**：
   - `/guanzhao` —— 观照**上一条 AI 回复**；
   - `/guanzhao 要观照的文本` —— 观照**你指定的文本**。

> 注意：按钮仅 **web 界面**（Explore → DeepSeek 官方网页）可见；iOS App 原生界面不渲染插件界面，请用 `/guanzhao` 命令。

agent 会用观照三问输出三张卡片：

1. **观照模式**：预设了什么价值立场？
2. **未言明的前提**：把什么当成了不言自明？
3. **受益方**：谁受益、谁被默认忽略？

只做追问，不下真假结论，不给解决方案。

> 三问观照（`/guanzhao` +「观照」按钮）由本插件（Pro）独占；「悟V9.0 深照 / 完整七层」由 Ultra（`guanzhao-mode-ask-ultra`）提供。两者可同时安装，互不冲突。

## 与「观照模式追问器」的区别

| | guanzhao-mode-ask（原版） | guanzhao-mode-ask-pro（本插件） |
| --- | --- | --- |
| 触发方式 | 说「观照一下：<文本>」 | web 界面点「观照」按钮，或打 `/guanzhao` |
| 定位 | 内容：可粘贴、跨 harness 的提示词 | 体验：DSH 里的「按一下」操作 |
| 核心 | 三问 CORE 的 source of truth | 从原版同步三问 CORE |

## 怎么装

### 方式一：「发现」索引（推荐）

DSH → 发现 → 添加索引源，贴入下面的 URL，然后搜索 `guanzhao`：

- **公共索引**（社区精选，PR 合并后约 1 天生效）：
  `https://cdn.jsdelivr.net/npm/dsh-plugin-catalog/index.json`
- **私人索引**（立即可用）：
  `https://raw.githubusercontent.com/ichuifeng/guanzhao-mode-ask-pro/main/docs/index.json`

### 方式二：npm

已发布到 npm：`dsh-guanzhao-mode-ask-pro`（latest 0.1.2）。

### 方式三：本地目录（开发者）

Plugins → Add plugin → 选本目录（`dsh-plugin/`）。

## 边界

- 插件本身不联网、不读写用户文件、不收集数据、不申请额外权限。
- 三问措辞由 `tools/sync.mjs` 从 `guanzhao-mode-ask` 同步，本插件内勿手改。

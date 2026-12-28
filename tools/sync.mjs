// 单一事实源：观照三问的「核心文本」在 ../guanzhao-mode-ask/tools/sync.mjs 的 CORE 里。
// 本脚本从那里提取 CORE，生成 guanzhao-mode-ask-pro 的 dsh-plugin/index.js（/guanzhao 命令）。
// 改三问措辞只改 mode-ask 的 sync.mjs CORE，然后在本仓库跑：node tools/sync.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join } from 'node:path'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SRC_SYNC = resolve(ROOT, '../guanzhao-mode-ask/tools/sync.mjs')

// —— 从 mode-ask 提取 CORE（零侵入：不修改 mode-ask 任何文件）——
const src = readFileSync(SRC_SYNC, 'utf8')
const startMark = 'const CORE = ['
const start = src.indexOf(startMark)
if (start === -1) throw new Error('在 mode-ask 的 tools/sync.mjs 里找不到 CORE 定义')
const end = src.indexOf("].join('\\n')", start)
if (end === -1) throw new Error('找不到 CORE 定义的结束标记')
const body = src.slice(start + startMark.length, end)
const parts = []
const re = /'((?:[^'\\]|\\.)*)'/g
let m
while ((m = re.exec(body)) !== null) {
  parts.push(m[1].replace(/\\'/g, "'").replace(/\\\\/g, '\\'))
}
const CORE = parts.join('\n')

// —— 生成 dsh-plugin/index.js ——
const indexJs = [
  "export const inject = ['commands']",
  '',
  '// 观照三问核心（由 tools/sync.mjs 从 guanzhao-mode-ask 同步，勿手改）',
  'const CORE = ' + JSON.stringify(CORE),
  '',
  'const MAX_CHARS = 4000',
  '',
  '// 构造一条合规的 user 消息：DSH 的 UserMessage 要求 role:\'user\' 与唯一 id（缺 role 会让',
  '// dsh-llm-deepseek 的 serialize 在「首条消息无 role」时抛 TypeError，最终报 TRANSPORT）。',
  'function userMessage(text, kind) {',
  '  return {',
  "    role: 'user',",
  '    id: globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + Math.random().toString(36).slice(2)),',
  "    content: [{ type: 'text', text }],",
  '    source: { kind },',
  '  }',
  '}',
  '',
  '// 提取最后一条 assistant 消息的纯文本；无 assistant 消息返回 null，有但无文本返回空串',
  'function lastAssistantText(agent) {',
  '  const messages = agent.session.deriveMessages()',
  '  for (let i = messages.length - 1; i >= 0; i--) {',
  '    const m = messages[i]',
  "    if (m.role !== 'assistant') continue",
  '    return (m.content || [])',
  "      .filter((b) => b && b.type === 'text')",
  '      .map((b) => b.text)',
  "      .join('\\n')",
  '      .trim()',
  '  }',
  '  return null',
  '}',
  '',
  '/**',
  ' * 注册 /guanzhao 命令：观照一段文本（留空则观照上一条 AI 回复）。',
  ' * 不发起网络请求、不读写用户文件、不申请额外权限。',
  ' */',
  'export function apply(ctx) {',
  "  ctx.effect(() => ctx.commands.register({",
  "    name: 'guanzhao',",
  "    description: '观照一段文本：用三问照出隐含价值立场、未言明前提与受益方。留空则观照上一条 AI 回复。只追问、不下真假结论。',",
  "    input: { hint: '要观照的文本（留空 = 观照上一条 AI 回复）' },",
  '    handler: ({ agent, rawInput }) => {',
  "      let target = (rawInput || '').trim()",
  "      let sourceLabel = '你指定的文本'",
  '      if (!target) {',
  '        const text = lastAssistantText(agent)',
  '        if (text === null) {',
  "          return { kind: 'error', text: '还没有可观照的 AI 回复。先让 agent 说一句话，再输入 /guanzhao。' }",
  '        }',
  "        if (text === '') {",
  "          return { kind: 'error', text: '上一条 AI 回复没有文本内容可观照。' }",
  '        }',
  '        target = text',
  "        sourceLabel = '上一条 AI 回复'",
  '      }',
  '',
  '      let truncated = false',
  '      if (target.length > MAX_CHARS) {',
  '        target = target.slice(0, MAX_CHARS)',
  '        truncated = true',
  '      }',
  '',
  '      const prompt = [',
  "        '你是「观照模式追问器」。',",
  '        CORE,',
  "        '',",
  "        '要观照的文本（' + sourceLabel + (truncated ? '，已截断到 ' + MAX_CHARS + ' 字符' : '') + '）：',",
  "        '',",
  '        target,',
  "      ].join('\\n')",
  '',
  "      agent.followup(userMessage(prompt, 'guanzhao'))",
  '',
  "      return { kind: 'success', text: '已触发观照' }",
  '    },',
  '  }))',
  '}',
  '',
].join('\n')

writeFileSync(join(ROOT, 'dsh-plugin/index.js'), indexJs)
console.log('synced dsh-plugin/index.js（CORE 来自 guanzhao-mode-ask）')
console.log('CORE 前 80 字：', CORE.slice(0, 80).replace(/\n/g, ' / '))

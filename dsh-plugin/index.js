export const inject = ['commands']

// 观照三问核心（由 tools/sync.mjs 从 guanzhao-mode-ask 同步，勿手改）
const CORE = "对下面这段文本，只输出三张卡片，不下「真/假」结论、不给解决方案：\n\n1. 观照模式：这段话预设了什么价值立场？（如技术乐观 / 增长主义 / 资本视角 / 道德优越…）\n2. 未言明的前提：它把什么当成了不言自明、无需证明的东西？\n3. 受益方：谁从这个前提里受益？（谁被默认、谁被忽略）\n\n规则：只做追问，不裁决对错；确定不了就标「推断」；保持三张卡片，不扩展成长篇分析，除非用户要求。"

const MAX_CHARS = 4000

// 构造一条合规的 user 消息：DSH 的 UserMessage 要求 role:'user' 与唯一 id（缺 role 会让
// dsh-llm-deepseek 的 serialize 在「首条消息无 role」时抛 TypeError，最终报 TRANSPORT）。
function userMessage(text, kind) {
  return {
    role: 'user',
    id: globalThis.crypto?.randomUUID?.() ?? (Date.now().toString(36) + Math.random().toString(36).slice(2)),
    content: [{ type: 'text', text }],
    source: { kind },
  }
}

// 提取最后一条 assistant 消息的纯文本；无 assistant 消息返回 null，有但无文本返回空串
function lastAssistantText(agent) {
  const messages = agent.session.deriveMessages()
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i]
    if (m.role !== 'assistant') continue
    return (m.content || [])
      .filter((b) => b && b.type === 'text')
      .map((b) => b.text)
      .join('\n')
      .trim()
  }
  return null
}

/**
 * 注册 /guanzhao 命令：观照一段文本（留空则观照上一条 AI 回复）。
 * 不发起网络请求、不读写用户文件、不申请额外权限。
 */
export function apply(ctx) {
  ctx.effect(() => ctx.commands.register({
    name: 'guanzhao',
    description: '观照一段文本：用三问照出隐含价值立场、未言明前提与受益方。留空则观照上一条 AI 回复。只追问、不下真假结论。',
    input: { hint: '要观照的文本（留空 = 观照上一条 AI 回复）' },
    handler: ({ agent, rawInput }) => {
      let target = (rawInput || '').trim()
      let sourceLabel = '你指定的文本'
      if (!target) {
        const text = lastAssistantText(agent)
        if (text === null) {
          return { kind: 'error', text: '还没有可观照的 AI 回复。先让 agent 说一句话，再输入 /guanzhao。' }
        }
        if (text === '') {
          return { kind: 'error', text: '上一条 AI 回复没有文本内容可观照。' }
        }
        target = text
        sourceLabel = '上一条 AI 回复'
      }

      let truncated = false
      if (target.length > MAX_CHARS) {
        target = target.slice(0, MAX_CHARS)
        truncated = true
      }

      const prompt = [
        '你是「观照模式追问器」。',
        CORE,
        '',
        '要观照的文本（' + sourceLabel + (truncated ? '，已截断到 ' + MAX_CHARS + ' 字符' : '') + '）：',
        '',
        target,
      ].join('\n')

      agent.followup(userMessage(prompt, 'guanzhao'))

      return { kind: 'success', text: '已触发观照' }
    },
  }))
}

// guanzhao-mode-ask-pro 浏览器端：在 composer 下方挂一个「观照」按钮。
// 点击 = 观照输入框里的文本（草稿为空则观照上一条 AI 回复）。仅 web 界面可见；
// iOS 原生界面不运行此文件，请使用 /guanzhao 命令。
window.__ModuleLoader__.load({
  id: 'dsh-guanzhao-mode-ask-pro',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    function GuanZhaoButton(props) {
      const { inputActions, useInput } = props
      const [hover, setHover] = React.useState(false)
      const draft = useInput((s) => s.draft) ?? ''

      const onClick = () => {
        const text = (draft || '').trim()
        // 草稿里有文本就观照草稿，否则观照上一条 AI 回复
        inputActions.setDraft(text ? '/guanzhao ' + text : '/guanzhao')
        inputActions.submit()
      }

      return h('button', {
        type: 'button',
        onClick,
        onMouseEnter: () => setHover(true),
        onMouseLeave: () => setHover(false),
        title: '观照输入框里的文本：三问照出隐含立场、未言明前提与受益方（草稿为空则观照上一条 AI 回复）',
        'aria-label': '观照输入框里的文本（草稿为空则观照上一条 AI 回复）',
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: '4px',
          padding: '2px 10px',
          fontSize: '12px',
          lineHeight: '20px',
          color: hover ? '#b0b0b0' : '#8a8a8a',
          background: hover ? 'rgba(128,128,128,0.10)' : 'transparent',
          border: '1px solid rgba(128,128,128,0.35)',
          borderRadius: '999px',
          cursor: 'pointer',
          transition: 'color 120ms ease, background 120ms ease',
        },
      },
        h('svg', {
          width: '13',
          height: '13',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '1.8',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          style: { display: 'block', flex: 'none' },
        },
          h('path', { d: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z' }),
          h('circle', { cx: '12', cy: '12', r: '3' }),
        ),
        '观照',
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('conversation.composer.dock', () =>
          ctx.slots.register(
            { name: 'conversation.composer.dock', id: 'guanzhao-mode-ask-pro-button', order: 5 },
            GuanZhaoButton,
          ),
        )
      },
    }
  },
})

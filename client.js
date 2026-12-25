window.__ModuleLoader__.load({
  id: 'dsh-quote-message',
  factory(require) {
    const React = require('react')
    const { Tooltip } = require('@deepseek-ai/dsh-client-ui-primitives/client')

    const NS = 'quote-message'
    const STYLE_ID = 'dsh-quote-message-style'
    const STYLE = `
.dsh-quote-action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: calc(28px + var(--dsh-content-font-delta, 0px));
  height: calc(28px + var(--dsh-content-font-delta, 0px));
  padding: 6px;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: var(--dsw-alias-label-tertiary);
  cursor: pointer;
}
.dsh-quote-action svg {
  flex: none;
  width: calc(16px + var(--dsh-content-font-delta, 0px));
  height: calc(16px + var(--dsh-content-font-delta, 0px));
}
@media (hover: hover) {
  .dsh-quote-action:hover {
    background: var(--dsw-alias-interactive-bg-hover);
    color: var(--dsw-alias-label-secondary);
  }
}
.dsh-quote-action:disabled {
  opacity: 0.4;
  cursor: default;
}
`

    const dict = {
      zh: {
        'action.quote': '引用整条消息',
        'action.quoted': '已引用',
        'summary.label': '引用消息',
      },
      en: {
        'action.quote': 'Quote whole message',
        'action.quoted': 'Quoted',
        'summary.label': 'Quoted message',
      },
    }

    /** 从当前会话快照中读取指定消息的可见正文 */
    function findMessageText(nodes, messageId) {
      for (const node of nodes) {
        const data = node.data
        if (!data) continue
        if (node.kind === 'turn-tail') {
          const closing = data.closing
          if (closing && closing.finalNode && closing.finalNode.messageId === messageId) {
            return (closing.blocks || [])
              .filter(block => block && block.kind === 'text' && typeof block.text === 'string')
              .map(block => block.text)
              .join('')
          }
        } else if (node.kind === 'user' || node.kind === 'steering') {
          if (data.messageId === messageId && Array.isArray(data.content)) {
            return data.content
              .filter(block => block && block.type === 'text' && typeof block.text === 'string')
              .map(block => block.text)
              .join('')
          }
        }
      }
      return ''
    }

    const QUOTE_ICON_PATHS = [
      'M3 3.2H13C13.55 3.2 14 3.65 14 4.2V10C14 10.55 13.55 11 13 11H7.2L4.5 13V11H3C2.45 11 2 10.55 2 10V4.2C2 3.65 2.45 3.2 3 3.2Z',
      'M5.6 5.8H6.6C6.85 5.8 7 5.95 7 6.2V6.6C7 6.85 6.85 7 6.6 7H5.8',
      'M9 5.8H10C10.25 5.8 10.4 5.95 10.4 6.2V6.6C10.4 6.85 10.25 7 10 7H9.2',
    ]

    function QuoteIcon() {
      return React.createElement('svg', {
        viewBox: '0 0 16 16',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.15,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      }, QUOTE_ICON_PATHS.map(d => React.createElement('path', { key: d, d })))
    }

    function QuoteMessageAction({ messageId, useChat, inputActions, t }) {
      const text = useChat(snapshot => findMessageText(snapshot.nodes.values(), messageId))
      const [done, setDone] = React.useState(false)
      React.useEffect(() => {
        if (!done) return
        const timer = window.setTimeout(() => setDone(false), 1200)
        return () => window.clearTimeout(timer)
      }, [done])
      const onClick = React.useCallback(() => {
        if (!text || !text.trim()) return
        const summary = {
          label: t('summary.label'),
          title: t('action.quote'),
          body: text,
        }
        if (inputActions.insertQuote(text, summary)) setDone(true)
      }, [text, inputActions, t])
      const label = t(done ? 'action.quoted' : 'action.quote')
      return React.createElement(Tooltip, { label, side: 'bottom' },
        React.createElement('button', {
          type: 'button',
          className: 'dsh-quote-action',
          'aria-label': label,
          disabled: !text,
          onClick,
        }, React.createElement(QuoteIcon)),
      )
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, dict), 'quote-message: dictionaries')
        ctx.effect(() => {
          if (document.getElementById(STYLE_ID)) return
          const style = document.createElement('style')
          style.id = STYLE_ID
          style.textContent = STYLE
          document.head.appendChild(style)
          return () => style.remove()
        }, 'quote-message: styles')

        for (const slot of ['conversation.chat.assistant-actions', 'conversation.chat.user-actions']) {
          ctx.slots.inject(slot, () => ctx.slots.register({
            name: slot,
            id: 'quote-message',
            order: 20,
            locale: NS,
          }, QuoteMessageAction))
        }
      },
    }
  },
})

# DSH Quote Message / 会话消息一键引用

在 Web 会话中，为每条用户消息和助手回复添加一个「引用整条消息」按钮，点击后把整条消息正文以引用块插入输入框，无需手动拖选文本。

Adds a one-click quote button to every user and assistant message in the DSH Web GUI, inserting the full message text into the composer as a quoted block.

## 安装 / Install

```sh
dsh plugin add github:henry1996-yl/dsh-quote-message
```

## 特性 / Features

- 注入 `conversation.chat.assistant-actions` 与 `conversation.chat.user-actions` 两个 live slot
- 与原生复制/分支按钮同款 28px 按钮、16px 气泡引号图标，支持悬浮提示与中英文
- 正文为空时按钮禁用；点击后在输入框插入引用块并短暂显示「已引用」

## 许可 / License

MIT

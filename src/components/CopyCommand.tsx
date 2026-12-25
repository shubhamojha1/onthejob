import { useState } from 'react'

/** A command with a copy button. Without JavaScript the text can still be selected. */
export function CopyCommand({ children }: { children: string }) {
  const [label, setLabel] = useState('Copy')

  async function copy() {
    try {
      await navigator.clipboard.writeText(children)
      setLabel('Copied')
    } catch {
      setLabel('Select the text to copy it')
    }
    setTimeout(() => setLabel('Copy'), 2000)
  }

  return (
    <div className="oj-command">
      <pre tabIndex={0}><code>{children}</code></pre>
      <button type="button" className="oj-text-button" onClick={copy}><span role="status">{label}</span></button>
    </div>
  )
}

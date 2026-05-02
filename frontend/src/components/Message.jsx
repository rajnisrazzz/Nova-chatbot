// src/components/Message.jsx

// ── parseMessage ────────────────────────────────────────────────────────────
// Splits raw text into an array of segments:
//   { type: 'text', content: '...' }
//   { type: 'code', lang: 'js', content: '...' }
//
// Example input:
//   "Here is a function:\n```js\nfunction hi() {}\n```\nHope that helps!"
//
// Example output:
//   [
//     { type: 'text', content: 'Here is a function:' },
//     { type: 'code', lang: 'js', content: 'function hi() {}' },
//     { type: 'text', content: 'Hope that helps!' },
//   ]

function parseMessage(text) {
  const segments = []

  // Regex matches:  ```optional-lang\n  ...code...  \n```
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g

  let lastIndex = 0
  let match

  while ((match = codeBlockRegex.exec(text)) !== null) {
    // Text before this code block
    if (match.index > lastIndex) {
      segments.push({
        type: 'text',
        content: text.slice(lastIndex, match.index),
      })
    }

    // The code block itself
    segments.push({
      type: 'code',
      lang: match[1] || 'plaintext',   // e.g. "js", "python", or ""
      content: match[2].trimEnd(),     // strip trailing newlines only
    })

    lastIndex = match.index + match[0].length
  }

  // Any remaining text after the last code block
  if (lastIndex < text.length) {
    segments.push({
      type: 'text',
      content: text.slice(lastIndex),
    })
  }

  return segments
}

// ── CodeBlock ───────────────────────────────────────────────────────────────
function CodeBlock({ lang, content }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(content)
  }

  return (
    <div className="mt-2 mb-1 rounded-lg overflow-hidden border border-gray-600/50 text-left">

      {/* Header bar — language label + copy button */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-900 border-b border-gray-600/50">
        <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">
          {lang || 'code'}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-gray-200 transition-colors"
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          Copy
        </button>
      </div>

      {/* Code area */}
      <pre className="bg-gray-950 px-4 py-3 overflow-x-auto text-[12px] leading-relaxed">
        <code className="font-mono text-green-300 whitespace-pre">
          {content}
        </code>
      </pre>

    </div>
  )
}

// ── BotAvatar ───────────────────────────────────────────────────────────────
function BotAvatar() {
  return (
    <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
      <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
      </svg>
    </div>
  )
}

// ── Message ─────────────────────────────────────────────────────────────────
// Props:
//   role  — 'user' | 'bot'
//   text  — raw string, may contain ```code blocks```

export default function Message({ role, text }) {
  const isUser   = role === 'user'
  const segments = parseMessage(text)

  return (
    <div className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}>

      {/* Bot avatar — left side */}
      {!isUser && <BotAvatar />}

      {/* Bubble */}
      <div
        className={`
          max-w-[78%] px-4 py-2.5 text-sm leading-relaxed shadow-sm
          ${isUser
            ? 'bg-blue-600 text-white rounded-2xl rounded-br-sm'
            : 'bg-gray-700 text-gray-100 rounded-2xl rounded-bl-sm'
          }
        `}
      >
        {segments.map((seg, i) =>
          seg.type === 'code' ? (
            // Code block — rendered as styled <pre><code>
            <CodeBlock key={i} lang={seg.lang} content={seg.content} />
          ) : (
            // Plain text — preserve newlines with whitespace-pre-wrap
            <span key={i} className="whitespace-pre-wrap">
              {seg.content}
            </span>
          )
        )}
      </div>

      {/* User avatar — right side */}
      {isUser && (
        <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center">
          <svg className="w-3.5 h-3.5 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        </div>
      )}

    </div>
  )
}
import { useState, useRef, useEffect } from 'react'
import Message from './Message'

const INITIAL_MESSAGES = [
  { id: 1, from: "bot", text: "Hey there! I'm Nova, your AI assistant. How can I help you today?" },
]

// ── Anthropic API call ─────────────────────────────────────────────────────
// Converts chat history to the format Anthropic expects, then fetches a reply.
async function fetchBotReply(chatHistory) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': import.meta.env.VITE_ANTHROPIC_API_KEY,  // from .env file
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',   // required for browser calls
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: "You are Nova, a friendly and helpful AI assistant. Keep replies concise and clear.",
      messages: chatHistory.map((msg) => ({
        role: msg.from === 'user' ? 'user' : 'assistant',
        content: msg.text,
      })),
    }),
  })

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error?.error?.message || 'API request failed')
  }

  const data = await response.json()
  return data.content[0].text   // the assistant's reply text
}

// ── BotAvatar ──────────────────────────────────────────────────────────────
function BotAvatar() {
  return (
    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md">
      <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" />
        <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
        <line x1="12" y1="2" x2="12" y2="4" />
      </svg>
    </div>
  )
}

// ── Typing indicator shown while waiting for API response ──────────────────
function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 justify-start">
      <BotAvatar />
      <div className="bg-gray-700 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-bounce" />
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function ChatWindow() {
  const [messages, setMessages]     = useState(INITIAL_MESSAGES)
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading]   = useState(false)   // true while waiting for API
  const [error, setError]           = useState(null)    // holds error string if API fails
  const bottomRef                   = useRef(null)

  // Auto-scroll to bottom on every new message or loading state change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // ── Send message + call API ──────────────────────────────────────────────
  const handleSend = async () => {
    const trimmed = inputValue.trim()
    if (!trimmed || isLoading) return   // block if empty or already waiting

    // 1. Append user message immediately so UI feels instant
    const userMessage = { id: Date.now(), from: 'user', text: trimmed }
    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setInputValue('')
    setError(null)

    // 2. Show typing indicator and call the API
    setIsLoading(true)
    try {
      const replyText = await fetchBotReply(updatedMessages)

      // 3. Append bot reply to chat
      const botMessage = { id: Date.now() + 1, from: 'bot', text: replyText }
      setMessages((prev) => [...prev, botMessage])

    } catch (err) {
      // 4. Show inline error message as a bot bubble
      setError(err.message)
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          from: 'bot',
          text: `⚠️ Something went wrong: ${err.message}`,
        },
      ])
    } finally {
      setIsLoading(false)   // always hide typing indicator
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  // ── UI ───────────────────────────────────────────────────────────────────
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-950 p-4">
      <div className="w-full max-w-md h-[600px] flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-gray-700/50">

        {/* ── Header ── */}
        <div className="flex items-center gap-3 px-4 py-3.5 bg-gray-900 border-b border-gray-700/60">
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow">
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="4" />
                <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
                <line x1="12" y1="2" x2="12" y2="4" />
              </svg>
            </div>
            {/* Status dot — amber when loading, green when idle */}
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-gray-900 transition-colors ${isLoading ? 'bg-amber-400' : 'bg-emerald-400'}`} />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white tracking-wide">Nova</p>
            <p className={`text-xs font-medium transition-colors ${isLoading ? 'text-amber-400' : 'text-emerald-400'}`}>
              {isLoading ? 'Typing...' : 'Online'}
            </p>
          </div>

          <div className="flex items-center gap-1">
            <button className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
            </button>
            <button className="p-2 rounded-lg text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/>
              </svg>
            </button>
          </div>
        </div>

        {/* ── Messages ── */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-800">

          {messages.map((msg) => (
            <Message key={msg.id} role={msg.from} text={msg.text} />
          ))}

          {/* Typing indicator — shown while API call is in flight */}
          {isLoading && <TypingIndicator />}

          {/* Scroll anchor */}
          <div ref={bottomRef} />

        </div>

        {/* ── Input Bar ── */}
        <div className="px-3 py-3 bg-gray-900 border-t border-gray-700/60">
          <div className={`flex items-center gap-2 bg-gray-800 rounded-xl px-3 py-2 border transition-colors ${isLoading ? 'border-gray-700 opacity-75' : 'border-gray-700 focus-within:border-violet-500/60'}`}>

            <button className="p-1 text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
              </svg>
            </button>

            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isLoading ? 'Nova is typing...' : 'Type a message...'}
              disabled={isLoading}
              className="flex-1 bg-transparent text-sm text-gray-100 placeholder-gray-500 outline-none disabled:cursor-not-allowed"
            />

            <button className="p-1 text-gray-500 hover:text-gray-300 transition-colors flex-shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/>
              </svg>
            </button>

            <button
              onClick={handleSend}
              disabled={!inputValue.trim() || isLoading}
              className="w-8 h-8 flex-shrink-0 rounded-lg bg-violet-600 hover:bg-violet-500 active:scale-95 transition-all flex items-center justify-center shadow disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                /* Spinner shown on send button while loading */
                <svg className="w-3.5 h-3.5 text-white animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z"/>
                </svg>
              ) : (
                <svg className="w-3.5 h-3.5 text-white translate-x-px" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              )}
            </button>

          </div>
          <p className="text-center text-[10px] text-gray-600 mt-2">Nova may make mistakes. Use with care.</p>
        </div>

      </div>
    </div>
  )
}
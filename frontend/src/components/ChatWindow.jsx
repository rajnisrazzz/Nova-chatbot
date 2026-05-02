// src/components/ChatWindow.jsx

import { useState, useRef, useEffect } from 'react'
import Message from './Message'
import TypingIndicator from './TypingIndicator'
import SuggestionChips from './SuggestionChips'           // ← new import
import { fetchBotReply } from '../api/fetchBotReply'

const INITIAL_MESSAGES = [
  { id: 1, from: 'bot', text: "Hey there! I'm Nova, your AI assistant. How can I help you today?" },
]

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

export default function ChatWindow() {
  const [messages, setMessages]       = useState(INITIAL_MESSAGES)
  const [inputValue, setInputValue]   = useState('')
  const [isLoading, setIsLoading]     = useState(false)
  const [showChips, setShowChips]     = useState(true)   // ← hidden after first send
  const bottomRef                     = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  // ── Core send logic — used by both input bar AND chip clicks ─────────────
  const sendMessage = async (text) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return

    // Hide chips permanently after the very first message
    setShowChips(false)

    const userMessage     = { id: Date.now(), from: 'user', text: trimmed }
    const updatedMessages = [...messages, userMessage]

    setMessages(updatedMessages)
    setInputValue('')
    setIsLoading(true)

    try {
      const replyText  = await fetchBotReply(updatedMessages)
      const botMessage = { id: Date.now() + 1, from: 'bot', text: replyText }
      setMessages((prev) => [...prev, botMessage])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, from: 'bot', text: `⚠️ Something went wrong: ${err.message}` },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  // Input bar send button
  const handleSend = () => sendMessage(inputValue)

  // Chip click — pass chip label directly into sendMessage
  const handleChipClick = (chipLabel) => {
    // Strip the decorative prefix (e.g. "✦  ") before sending
    const cleanText = chipLabel.replace(/^✦\s+/, '')
    sendMessage(cleanText)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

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
            <span className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-gray-900 transition-colors duration-300 ${isLoading ? 'bg-amber-400' : 'bg-emerald-400'}`} />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-white tracking-wide">Nova</p>
            <p className={`text-xs font-medium transition-colors duration-300 ${isLoading ? 'text-amber-400' : 'text-emerald-400'}`}>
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
          {isLoading && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* ── Suggestion Chips — sits between messages and input bar ── */}
        <div className="bg-gray-800 border-t border-gray-700/40 pt-3">
          <SuggestionChips
            onChipClick={handleChipClick}
            visible={showChips}
          />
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
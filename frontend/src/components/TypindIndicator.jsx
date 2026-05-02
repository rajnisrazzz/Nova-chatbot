
export default function TypingIndicator() {
  return (
    <div className="flex items-end gap-2 justify-start">

      {/* Bot avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md">
        <svg
          className="w-4 h-4 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="8" r="4" />
          <path d="M6 20v-2a6 6 0 0 1 12 0v2" />
          <line x1="12" y1="2" x2="12" y2="4" />
        </svg>
      </div>

      {/* Bubble with 3 bouncing dots */}
      <div className="bg-gray-700 px-4 py-3 rounded-2xl rounded-bl-sm shadow-sm flex items-center gap-1.5">

        {/* Dot 1 — starts first */}
        <span
          className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: '0ms', animationDuration: '900ms' }}
        />

        {/* Dot 2 — slight delay */}
        <span
          className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: '150ms', animationDuration: '900ms' }}
        />

        {/* Dot 3 — latest delay */}
        <span
          className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"
          style={{ animationDelay: '300ms', animationDuration: '900ms' }}
        />

      </div>
    </div>
  )
}
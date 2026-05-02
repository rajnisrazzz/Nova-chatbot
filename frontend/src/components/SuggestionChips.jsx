// src/components/SuggestionChips.jsx

const CHIPS = [
  { id: 1, label: '✦  Explain recursion' },
  { id: 2, label: '✦  What is an API?' },
  { id: 3, label: '✦  Python vs JavaScript' },
  { id: 4, label: '✦  What is Big O?' },
]

// Props:
//   onChipClick(text) — called with the chip label when user clicks
//   visible          — boolean, parent hides this after first message

export default function SuggestionChips({ onChipClick, visible }) {

  // Don't render at all once hidden — clean unmount, no lingering space
  if (!visible) return null

  return (
    <div className="px-4 pb-3">

      {/* Label */}
      <p className="text-[11px] text-gray-500 font-medium mb-2 tracking-wide uppercase">
        Suggested
      </p>

      {/* Chip grid — wraps naturally on small screens */}
      <div className="flex flex-wrap gap-2">
        {CHIPS.map((chip) => (
          <button
            key={chip.id}
            onClick={() => onChipClick(chip.label)}
            className="
              px-3 py-1.5
              text-xs font-medium text-gray-300
              bg-gray-700/60 hover:bg-violet-600/30
              border border-gray-600 hover:border-violet-500/60
              rounded-full
              transition-all duration-200
              hover:text-white
              active:scale-95
            "
          >
            {chip.label}
          </button>
        ))}
      </div>

    </div>
  )
}
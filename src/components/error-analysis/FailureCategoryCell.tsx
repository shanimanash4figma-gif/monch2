// ─────────────────────────────────────────────────────────────────────────────
// FailureCategoryCell
//
// Renders an editable dropdown for Failure Category.
//
// FUTURE: When the Claude skill is ready, uncomment the "Suggest with AI"
// button handler and replace the TODO with an actual skill call:
//
//   const suggestion = await suggestFailureCategory({ input, output, annotation })
//   onChange(suggestion)
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react"
import { Sparkles } from "lucide-react"
import { FAILURE_CATEGORIES } from "./types"

interface Props {
  value: string
  onChange: (value: string) => void
  // FUTURE: pass row context for AI suggestion
  // rowContext?: { input: string; output: string; annotation: string }
}

export function FailureCategoryCell({ value, onChange }: Props) {
  const [aiLoading, setAiLoading] = useState(false)

  // FUTURE: replace this stub with real Claude skill call
  const handleAISuggest = async () => {
    setAiLoading(true)
    // TODO: const suggestion = await suggestFailureCategory(rowContext)
    // onChange(suggestion)
    setTimeout(() => setAiLoading(false), 800) // stub delay
  }

  return (
    <div className="flex items-center gap-1.5 min-w-[180px]">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 text-[12px] font-['Rubik',sans-serif] bg-white border border-[#e2e8f0] rounded-[6px] px-2 py-1.5 text-[#0f172a] focus:outline-none focus:border-[#0068f5] focus:ring-1 focus:ring-[#0068f5]/20 transition-colors cursor-pointer"
        title="Failure Category — will be suggested by Claude skill in the future"
      >
        <option value="">— בחר קטגוריה —</option>
        {FAILURE_CATEGORIES.map((cat) => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      {/* AI Suggest button — wired up when skill is ready */}
      <button
        type="button"
        onClick={handleAISuggest}
        disabled={aiLoading}
        title="Suggest with Claude AI (coming soon)"
        className="shrink-0 flex items-center justify-center size-[26px] rounded-[6px] border border-dashed border-[#cbd5e1] text-[#94a3b8] hover:border-[#0068f5] hover:text-[#0068f5] hover:bg-[#eff6ff] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {aiLoading
          ? <span className="size-[10px] rounded-full border-2 border-[#0068f5] border-t-transparent animate-spin block" />
          : <Sparkles size={11} />
        }
      </button>
    </div>
  )
}

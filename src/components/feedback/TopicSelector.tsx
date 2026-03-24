import { useState, useRef, useEffect } from "react"
import { TOPICS_DATA } from "../../data/topicsData"
import type { MainTopic, SubTopic } from "../../data/topicsData"

// ── Searchable Dropdown ────────────────────────────────────────────────────────
function SearchableDropdown({
  placeholder,
  value,
  options,
  onSelect,
  disabled,
}: {
  placeholder: string
  value: string
  options: { label: string; value: string }[]
  onSelect: (value: string) => void
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  )

  const selectedLabel = options.find((o) => o.value === value)?.label ?? ""

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch("")
      }
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  const handleOpen = () => {
    if (disabled) return
    setOpen(true)
    setSearch("")
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const handleSelect = (val: string) => {
    onSelect(val)
    setOpen(false)
    setSearch("")
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onSelect("")
    setOpen(false)
    setSearch("")
  }

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Trigger button */}
      <button
        type="button"
        onClick={handleOpen}
        disabled={disabled}
        className="w-full flex items-center justify-between gap-2 bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-2 font-['Rubik',sans-serif] text-[13px] transition-colors disabled:opacity-40 disabled:cursor-not-allowed hover:border-[#475569] focus:outline-none focus:border-[#0068f5]"
        style={{ color: value ? "#e2e8f0" : "#475569" }}
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill="none"
          className={`shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
          style={{ color: "#64748b" }}
        >
          <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="flex-1 text-right truncate" dir="rtl">
          {value ? selectedLabel : placeholder}
        </span>
        {value && (
          <span
            role="button"
            onClick={handleClear}
            className="shrink-0 flex items-center justify-center size-[16px] rounded-full bg-[#334155] hover:bg-[#475569] transition-colors cursor-pointer"
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
              <path d="M1 1L7 7M7 1L1 7" stroke="#94a3b8" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </span>
        )}
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className="absolute z-50 w-full mt-1 bg-[#1e293b] border border-[#334155] rounded-[8px] shadow-2xl overflow-hidden"
          style={{ top: "100%", right: 0 }}
        >
          {/* Search input */}
          <div className="px-2 py-2 border-b border-[#334155]">
            <div className="relative">
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "#64748b" }}
              >
                <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M8 8l2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="חיפוש..."
                dir="rtl"
                className="w-full bg-[#0f172a] border border-[#334155] rounded-[6px] pr-7 pl-2 py-1.5 font-['Rubik',sans-serif] text-[12px] text-[#e2e8f0] placeholder:text-[#475569] focus:outline-none focus:border-[#0068f5] transition-colors"
              />
            </div>
          </div>

          {/* Options list */}
          <div className="max-h-[220px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-3 py-3 text-center font-['Rubik',sans-serif] text-[12px] text-[#475569]">
                לא נמצאו תוצאות
              </div>
            ) : (
              filtered.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt.value)}
                  className="w-full text-right px-3 py-2 font-['Rubik',sans-serif] text-[12px] leading-[18px] transition-colors hover:bg-[#0f172a]"
                  style={{
                    color: opt.value === value ? "#60a5fa" : "#94a3b8",
                    backgroundColor: opt.value === value ? "#0f172a" : "transparent",
                  }}
                  dir="rtl"
                >
                  {opt.label}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ── TopicSelector ──────────────────────────────────────────────────────────────
interface TopicSelectorProps {
  mainTopic: string
  subTopic: string
  onMainTopicChange: (value: string) => void
  onSubTopicChange: (value: string) => void
}

export function TopicSelector({ mainTopic, subTopic, onMainTopicChange, onSubTopicChange }: TopicSelectorProps) {
  const mainOptions = TOPICS_DATA.map((t: MainTopic) => ({
    label: t.name,
    value: t.code,
  }))

  const selectedMain = TOPICS_DATA.find((t: MainTopic) => t.code === mainTopic)
  const subOptions = selectedMain
    ? selectedMain.subtopics.map((s: SubTopic) => ({
        label: s.name,
        value: s.code,
      }))
    : []

  const handleMainChange = (value: string) => {
    onMainTopicChange(value)
    onSubTopicChange("") // reset subtopic when main changes
  }

  return (
    <div
      className="mt-3 rounded-[10px] border border-[#1e3a5f] bg-[#0c1e33] p-3 flex flex-col gap-3"
      dir="rtl"
    >
      <div className="flex items-center gap-2 mb-1">
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ color: "#60a5fa" }}>
          <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
          <path d="M7 4v3l2 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
        <span className="font-['Rubik',sans-serif] text-[11px] font-semibold text-[#60a5fa] uppercase tracking-wide">
          בחירת נושא נכון
        </span>
      </div>

      {/* Main topic */}
      <div className="flex flex-col gap-1.5">
        <label className="font-['Rubik',sans-serif] text-[11px] text-[#64748b]">נושא ראשי</label>
        <SearchableDropdown
          placeholder="בחר נושא ראשי..."
          value={mainTopic}
          options={mainOptions}
          onSelect={handleMainChange}
        />
      </div>

      {/* Subtopic — only shown once main is selected */}
      {mainTopic && (
        <div className="flex flex-col gap-1.5">
          <label className="font-['Rubik',sans-serif] text-[11px] text-[#64748b]">נושא משני</label>
          <SearchableDropdown
            placeholder={subOptions.length > 0 ? "בחר נושא משני..." : "אין נושאים משניים"}
            value={subTopic}
            options={subOptions}
            onSelect={onSubTopicChange}
            disabled={subOptions.length === 0}
          />
        </div>
      )}
    </div>
  )
}

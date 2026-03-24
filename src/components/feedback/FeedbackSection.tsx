import type { CorrectnessValue } from "../../types/feedback"

interface FeedbackSectionProps {
  title: string
  data?: string
  commentPlaceholder: string
  value: CorrectnessValue | ""
  comment: string
  onValueChange: (value: CorrectnessValue | "") => void
  onCommentChange: (comment: string) => void
}

const OPTIONS: CorrectnessValue[] = ["נכון", "לא נכון"]

export function FeedbackSection({
  title,
  data,
  commentPlaceholder,
  value,
  comment,
  onValueChange,
  onCommentChange,
}: FeedbackSectionProps) {
  return (
    <div className="flex flex-col gap-3 pb-4 border-b border-[#1e293b]" dir="rtl">
      <div className="flex flex-col gap-1">
        <p className="font-['Rubik',sans-serif] text-[13px] text-[#94a3b8] font-medium">{title}</p>
        {data && (
          <p className="font-['Rubik',sans-serif] text-[12px] text-[#60a5fa] leading-[18px] bg-[#1e293b] rounded-[8px] px-3 py-2 break-words whitespace-pre-line">
            {data}
          </p>
        )}
      </div>

      {/* Options */}
      <div className="flex gap-2">
        {OPTIONS.map((option) => {
          const selected = value === option
          const isPositive = option === "נכון"
          return (
            <label
              key={option}
              onClick={(e) => { e.preventDefault(); onValueChange(selected ? "" : option) }}
              className="flex items-center gap-2 cursor-pointer px-3 py-2 rounded-[8px] border transition-all select-none"
              style={{
                borderColor: selected
                  ? isPositive ? "#166534" : "#7f1d1d"
                  : "#1e293b",
                backgroundColor: selected
                  ? isPositive ? "#052e1666" : "#2d000066"
                  : "#1e293b",
              }}
            >
              <input
                type="radio"
                name={title}
                value={option}
                checked={selected}
                onChange={() => {}}
                className="sr-only"
              />
              <div
                className="size-[14px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                style={{
                  borderColor: selected
                    ? isPositive ? "#4ade80" : "#f87171"
                    : "#475569",
                }}
              >
                {selected && (
                  <div
                    className="size-[6px] rounded-full"
                    style={{ backgroundColor: isPositive ? "#4ade80" : "#f87171" }}
                  />
                )}
              </div>
              <span
                className="font-['Rubik',sans-serif] text-[13px] transition-colors"
                style={{
                  color: selected
                    ? isPositive ? "#4ade80" : "#f87171"
                    : "#64748b",
                }}
              >
                {option}
              </span>
            </label>
          )
        })}
      </div>

      {/* Comment */}
      <textarea
        value={comment}
        onChange={(e) => onCommentChange(e.target.value)}
        placeholder={commentPlaceholder}
        dir="rtl"
        rows={2}
        className="w-full resize-none bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-2 font-['Rubik',sans-serif] text-[12px] text-[#e2e8f0] placeholder:text-[#475569] leading-[20px] focus:outline-none focus:border-[#0068f5] transition-colors"
      />
    </div>
  )
}

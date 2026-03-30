// ─────────────────────────────────────────────────────────────────────────────
// TraceTable — main table component for Error Analysis
// ─────────────────────────────────────────────────────────────────────────────

import { useState } from "react"
import { ChevronDown, ChevronUp, Trash2 } from "lucide-react"
import type { TraceRow } from "./types"
import { FailureCategoryCell } from "./FailureCategoryCell"

interface Props {
  rows: TraceRow[]
  onRowChange: (id: string, field: keyof TraceRow, value: string) => void
  onRowDelete: (id: string) => void
}

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleString("he-IL", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    })
  } catch {
    return iso
  }
}

// Expandable long-text cell
function LongTextCell({
  value, onChange, placeholder, readOnly,
}: {
  value: string
  onChange?: (v: string) => void
  placeholder?: string
  readOnly?: boolean
}) {
  const [expanded, setExpanded] = useState(false)
  const SHORT = 120
  const isLong = value.length > SHORT

  if (readOnly) {
    return (
      <div className="relative">
        <p
          className="text-[12px] text-[#334155] font-['Rubik',sans-serif] leading-relaxed whitespace-pre-wrap"
          style={{ maxHeight: expanded ? "none" : "4.5rem", overflow: "hidden" }}
        >
          {value || <span className="text-[#94a3b8] italic">{placeholder}</span>}
        </p>
        {isLong && (
          <button
            type="button"
            onClick={() => setExpanded((p) => !p)}
            className="mt-1 flex items-center gap-0.5 text-[10px] text-[#0068f5] hover:underline font-['Rubik',sans-serif]"
          >
            {expanded ? <><ChevronUp size={10} /> פחות</> : <><ChevronDown size={10} /> עוד</>}
          </button>
        )}
      </div>
    )
  }

  return (
    <div>
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder}
        rows={expanded ? 6 : 2}
        dir="rtl"
        className="w-full text-[12px] font-['Rubik',sans-serif] text-[#334155] bg-transparent border border-transparent hover:border-[#e2e8f0] focus:border-[#0068f5] focus:ring-1 focus:ring-[#0068f5]/20 rounded-[6px] px-2 py-1.5 resize-none transition-colors focus:outline-none placeholder:text-[#94a3b8] placeholder:italic leading-relaxed"
      />
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((p) => !p)}
          className="mt-0.5 flex items-center gap-0.5 text-[10px] text-[#0068f5] hover:underline font-['Rubik',sans-serif]"
        >
          {expanded ? <><ChevronUp size={10} /> פחות</> : <><ChevronDown size={10} /> הרחב</>}
        </button>
      )}
    </div>
  )
}

const TH = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <th className={`px-3 py-3 text-right text-[11px] font-semibold text-[#64748b] uppercase tracking-wide font-['Rubik',sans-serif] whitespace-nowrap border-b border-[#e2e8f0] bg-[#f8fafc] ${className}`}>
    {children}
  </th>
)

export function TraceTable({ rows, onRowChange, onRowDelete }: Props) {
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-[14px] text-[#94a3b8] font-['Rubik',sans-serif]">אין נתונים להצגה</p>
        <p className="text-[12px] text-[#cbd5e1] font-['Rubik',sans-serif] mt-1">הוסף שורות או העלה קובץ</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-[10px] border border-[#e2e8f0]">
      <table className="w-full border-collapse min-w-[900px]" dir="rtl">
        <thead>
          <tr>
            <TH className="w-[130px]">Timestamp</TH>
            <TH className="w-[200px]">Input</TH>
            <TH className="w-[220px]">Output</TH>
            <TH className="w-[200px]">Annotation</TH>
            <TH className="w-[220px]">
              <span className="flex items-center gap-1.5">
                Failure Category
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-medium bg-[#eff6ff] text-[#0068f5] border border-[#bfdbfe] normal-case tracking-normal">
                  ✦ AI-ready
                </span>
              </span>
            </TH>
            <TH className="w-[44px]"></TH>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr
              key={row.id}
              className={`group border-b border-[#f1f5f9] last:border-0 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-[#fafafa]"} hover:bg-[#f0f7ff]`}
            >
              {/* Timestamp */}
              <td className="px-3 py-3 align-top">
                <span className="text-[11px] text-[#64748b] font-mono whitespace-nowrap">
                  {formatTimestamp(row.timestamp)}
                </span>
              </td>

              {/* Input — read-only expandable */}
              <td className="px-3 py-2.5 align-top max-w-[200px]">
                <LongTextCell value={row.input} readOnly placeholder="—" />
              </td>

              {/* Output — read-only expandable */}
              <td className="px-3 py-2.5 align-top max-w-[220px]">
                <LongTextCell value={row.output} readOnly placeholder="—" />
              </td>

              {/* Annotation — editable */}
              <td className="px-3 py-2.5 align-top max-w-[200px]">
                <LongTextCell
                  value={row.annotation}
                  onChange={(v) => onRowChange(row.id, "annotation", v)}
                  placeholder="הוסף הערה..."
                />
              </td>

              {/* Failure Category — AI-ready editable */}
              <td className="px-3 py-2.5 align-top">
                <FailureCategoryCell
                  value={row.failureCategory}
                  onChange={(v) => onRowChange(row.id, "failureCategory", v)}
                />
              </td>

              {/* Delete */}
              <td className="px-2 py-2.5 align-top">
                <button
                  type="button"
                  onClick={() => onRowDelete(row.id)}
                  title="מחק שורה"
                  className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center size-[26px] rounded-[6px] text-[#94a3b8] hover:text-[#ef4444] hover:bg-[#fef2f2] border border-transparent hover:border-[#fecaca]"
                >
                  <Trash2 size={12} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

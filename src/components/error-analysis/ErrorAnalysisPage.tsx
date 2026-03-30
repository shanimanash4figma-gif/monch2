import { useState, useRef } from "react"
import { Link } from "react-router"
import { ArrowLeft, Plus, Download, Upload, BarChart2 } from "lucide-react"
import type { TraceRow } from "./types"
import { FAILURE_CATEGORIES } from "./types"
import { SAMPLE_ROWS } from "./useSampleData"
import { TraceTable } from "./TraceTable"

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────
function makeEmptyRow(): TraceRow {
  return {
    id: Date.now().toString(),
    timestamp: new Date().toISOString(),
    input: "",
    output: "",
    annotation: "",
    failureCategory: "",
  }
}

function downloadJson(rows: TraceRow[]) {
  const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" })
  const url = URL.createObjectURL(blob)
  const a = document.createElement("a")
  a.href = url
  a.download = `error-analysis-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
}

// ─────────────────────────────────────────────────────────────────────────────
// Stats bar
// ─────────────────────────────────────────────────────────────────────────────
function StatsBar({ rows }: { rows: TraceRow[] }) {
  const total = rows.length
  const categorized = rows.filter((r) => r.failureCategory).length
  const uncategorized = total - categorized

  const categoryCount = FAILURE_CATEGORIES.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = rows.filter((r) => r.failureCategory === cat).length
    return acc
  }, {})

  const topCategory = Object.entries(categoryCount)
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])[0]

  return (
    <div className="flex flex-wrap items-center gap-3 mb-5">
      {[
        { label: "Total traces", value: total, color: "#0f172a" },
        { label: "Categorized", value: categorized, color: "#059669" },
        { label: "Uncategorized", value: uncategorized, color: uncategorized > 0 ? "#d97706" : "#94a3b8" },
        topCategory
          ? { label: "Top failure", value: `${topCategory[0]} (${topCategory[1]})`, color: "#0068f5" }
          : null,
      ].filter(Boolean).map((s) => (
        <div
          key={s!.label}
          className="flex items-center gap-2 bg-white border border-[#e2e8f0] rounded-[8px] px-3 py-2"
        >
          <span className="text-[11px] text-[#64748b] font-['Rubik',sans-serif]">{s!.label}</span>
          <span className="text-[13px] font-semibold font-['Rubik',sans-serif]" style={{ color: s!.color }}>
            {s!.value}
          </span>
        </div>
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Filter bar
// ─────────────────────────────────────────────────────────────────────────────
function FilterBar({
  search, onSearch, categoryFilter, onCategoryFilter,
}: {
  search: string
  onSearch: (v: string) => void
  categoryFilter: string
  onCategoryFilter: (v: string) => void
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      <input
        type="text"
        value={search}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="חיפוש חופשי — input, output, annotation..."
        dir="rtl"
        className="flex-1 min-w-[220px] max-w-[400px] text-[12px] font-['Rubik',sans-serif] bg-white border border-[#e2e8f0] rounded-[8px] px-3 py-2 focus:outline-none focus:border-[#0068f5] focus:ring-1 focus:ring-[#0068f5]/20 placeholder:text-[#94a3b8] transition-colors"
      />
      <select
        value={categoryFilter}
        onChange={(e) => onCategoryFilter(e.target.value)}
        className="text-[12px] font-['Rubik',sans-serif] bg-white border border-[#e2e8f0] rounded-[8px] px-3 py-2 focus:outline-none focus:border-[#0068f5] text-[#334155] cursor-pointer transition-colors"
      >
        <option value="">כל הקטגוריות</option>
        <option value="__uncategorized__">ללא קטגוריה</option>
        {FAILURE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────
// Main page
// ─────────────────────────────────────────────────────────────────────────────
export function ErrorAnalysisPage() {
  const [rows, setRows] = useState<TraceRow[]>(SAMPLE_ROWS)
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  // ── Row operations ─────────────────────────────────────────────────────────
  const handleRowChange = (id: string, field: keyof TraceRow, value: string) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  const handleRowDelete = (id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id))
  }

  const handleAddRow = () => {
    setRows((prev) => [makeEmptyRow(), ...prev])
  }

  // ── File import ────────────────────────────────────────────────────────────
  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string) as TraceRow[]
        setRows(parsed)
      } catch {
        alert("קובץ לא תקין — נא להעלות JSON בפורמט נכון")
      }
    }
    reader.readAsText(file)
    e.target.value = ""
  }

  // ── Filtering ──────────────────────────────────────────────────────────────
  const filteredRows = rows.filter((r) => {
    const q = search.toLowerCase()
    const matchSearch = !q || [r.input, r.output, r.annotation].some((f) =>
      f.toLowerCase().includes(q)
    )
    const matchCategory =
      !categoryFilter
        ? true
        : categoryFilter === "__uncategorized__"
        ? !r.failureCategory
        : r.failureCategory === categoryFilter
    return matchSearch && matchCategory
  })

  return (
    <div className="min-h-screen bg-[#f8fafc]" dir="rtl">

      {/* Top bar */}
      <div className="w-full h-[52px] flex items-center justify-between px-6 sticky top-0 z-40 bg-[#0f172a] border-b border-[#1e293b]">
        <Link
          to="/"
          className="flex items-center gap-2 text-[#94a3b8] hover:text-white transition-colors text-[13px] font-['Rubik',sans-serif]"
        >
          <ArrowLeft size={14} />
          חזרה
        </Link>
        <div className="flex items-center gap-2">
          <BarChart2 size={15} className="text-[#60a5fa]" />
          <span className="text-white text-[14px] font-medium font-['Rubik',sans-serif]">Error Analysis</span>
        </div>
        <div className="w-[80px]" /> {/* spacer */}
      </div>

      {/* Page content */}
      <div className="max-w-[1400px] mx-auto px-6 py-7">

        {/* Header row */}
        <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
          <div>
            <h1 className="text-[22px] font-bold text-[#0f172a] font-['Rubik',sans-serif] mb-1">
              Error Analysis
            </h1>
            <p className="text-[13px] text-[#64748b] font-['Rubik',sans-serif]">
              סקירת traces — אנוטציה, קטגוריזציית כשלים וניתוח
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {/* Import JSON */}
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#e2e8f0] bg-white text-[12px] text-[#334155] font-['Rubik',sans-serif] hover:border-[#0068f5] hover:text-[#0068f5] transition-colors"
            >
              <Upload size={13} />
              ייבוא JSON
            </button>

            {/* Export JSON */}
            <button
              type="button"
              onClick={() => downloadJson(rows)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-[#e2e8f0] bg-white text-[12px] text-[#334155] font-['Rubik',sans-serif] hover:border-[#0068f5] hover:text-[#0068f5] transition-colors"
            >
              <Download size={13} />
              ייצוא JSON
            </button>

            {/* Add row */}
            <button
              type="button"
              onClick={handleAddRow}
              className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#0068f5] text-white text-[12px] font-['Rubik',sans-serif] hover:bg-[#0057cc] transition-colors"
            >
              <Plus size={13} />
              הוסף שורה
            </button>
          </div>
        </div>

        {/* Stats */}
        <StatsBar rows={rows} />

        {/* Filters */}
        <FilterBar
          search={search}
          onSearch={setSearch}
          categoryFilter={categoryFilter}
          onCategoryFilter={setCategoryFilter}
        />

        {/* AI-ready notice */}
        <div className="flex items-center gap-2 mb-4 px-3 py-2 rounded-[8px] bg-[#eff6ff] border border-[#bfdbfe] w-fit">
          <span className="text-[11px] text-[#0068f5] font-['Rubik',sans-serif]">
            ✦ עמודת <strong>Failure Category</strong> מוכנה לחיבור Claude skill — לחצן ה-AI יהיה פעיל ברגע שה-skill יהיה מוכן
          </span>
        </div>

        {/* Result count */}
        {(search || categoryFilter) && (
          <p className="text-[11px] text-[#64748b] font-['Rubik',sans-serif] mb-2">
            מציג {filteredRows.length} מתוך {rows.length} שורות
          </p>
        )}

        {/* Table */}
        <TraceTable
          rows={filteredRows}
          onRowChange={handleRowChange}
          onRowDelete={handleRowDelete}
        />
      </div>
    </div>
  )
}

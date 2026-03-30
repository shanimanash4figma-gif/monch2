"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { createPortal } from "react-dom"
import { Link } from "react-router"
import { ArrowLeft, ClipboardCheck, ChevronLeft, ChevronRight } from "lucide-react"
import { EVALUATION_ITEMS } from "../../data/evaluationItems"
import { TOPICS_DATA } from "../../data/topicsData"
import { getFormMismatch } from "../../utils/formMismatch"
import { AnswerPreview } from "./AnswerPreview"
import { FeedbackForm } from "./FeedbackForm"
import type { ActionType, FeedbackFormState, FeedbackRecord } from "../../types/feedback"
import { saveFeedback, updateFeedback, loadAllFeedbacks } from "../../lib/feedbackService"

const REVIEWERS = ["אודיה", "יעקב", "משה", "שני"]
const REVIEWER_COLORS: Record<string, string> = {
  אודיה: "#7c3aed",
  יעקב: "#0068f5",
  משה: "#059669",
  שני: "#e11d48",
}

// ── Types ─────────────────────────────────────────────────────────────────────
interface SavedRecord extends FeedbackRecord {
  id: string
  _firestoreId?: string   // מזהה Firestore לצורך עדכון
  question?: string
  rawAnswer?: string
  systemActionType?: ActionType
  reasoning?: string
  topicDescription?: string
  correctedMainTopicName?: string
  correctedSubTopicName?: string
  formMainCode?: string
  formSubCode?: string
  formMainTopicName?: string
  formSubTopicName?: string
  classifiedMainCode?: string
  classifiedSubCode?: string
  formTopicMismatch?: boolean
  formTopicMismatchNote?: string
}

// ── Header ────────────────────────────────────────────────────────────────────
function FeedbackHeader() {
  return (
    <div
      className="w-full h-[56px] flex items-center justify-between px-4 md:px-8 shrink-0"
      style={{ backgroundImage: "linear-gradient(141.916deg, rgb(2, 95, 219) 2.3594%, rgb(2, 95, 219) 35.708%, rgb(11, 54, 104) 97.641%)" }}
    >
      <Link
        to="/"
        className="flex items-center gap-2 text-white/80 text-[13px] font-['Rubik',sans-serif] hover:text-white hover:underline transition-all"
      >
        <ArrowLeft size={14} />
        חזרה לממשק הראשי
      </Link>
      <div className="flex items-center gap-2">
        <ClipboardCheck className="text-white/80" size={16} />
        <span className="font-['Rubik',sans-serif] text-white font-bold text-[14px]">
          ממשק פידבק — משרד הבינוי והשיכון
        </span>
      </div>
    </div>
  )
}

// ── Saved feedback card ───────────────────────────────────────────────────────
function SavedFeedbackCard({
  record,
  onEdit,
  onDelete,
}: {
  record: SavedRecord
  onEdit: () => void
  onDelete: () => void
}) {
  const verdicts = [
    { label: "נושא ראשי", value: record.mainTopicCorrect, comment: record.mainTopicComment },
    { label: "נושאים נוספים", value: record.additionalTopicsCorrect, comment: record.additionalTopicsComment },
    { label: "דפי מידע", value: record.infoPagesCorrect, comment: record.infoPagesComment },
    { label: "טופס פנייה", value: record.contactFormCorrect, comment: record.contactFormComment },
  ].filter((v) => v.value)

  const name = record.reviewerName || "אנונימי"
  const color = REVIEWER_COLORS[name] ?? "#0068f5"
  const dt = new Date(record.createdAt).toLocaleString("he-IL", {
    hour: "2-digit", minute: "2-digit", day: "numeric", month: "numeric",
  })

  return (
    <div className="rounded-[8px] border border-[#1e293b] bg-[#0c1524] p-4" dir="rtl">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {/* Edit */}
          <button
            onClick={onEdit}
            title="ערוך פידבק"
            className="flex items-center justify-center size-[28px] rounded-[8px] bg-[#1e293b] hover:bg-[#0068f5] transition-colors"
          >
            <svg className="size-[13px]" fill="none" viewBox="0 0 24 24">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          {/* Delete */}
          <button
            onClick={onDelete}
            title="מחק פידבק"
            className="flex items-center justify-center size-[28px] rounded-[8px] bg-[#1e293b] hover:bg-[#7f1d1d] transition-colors"
          >
            <svg className="size-[13px]" fill="none" viewBox="0 0 24 24">
              <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <span className="font-['Rubik',sans-serif] text-[11px] text-[#475569]">{dt}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="font-['Rubik',sans-serif] text-[13px] text-white font-bold">{name}</span>
          <div className="size-[26px] rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: color }}>
            <span className="text-white text-[11px] font-bold font-['Rubik',sans-serif]">{name[0]}</span>
          </div>
        </div>
      </div>

      {verdicts.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {verdicts.map((v, i) => (
            <span key={i} className={`text-[11px] font-['Rubik',sans-serif] px-2 py-0.5 rounded-full border ${
              v.value === "נכון" ? "bg-[#052e16] text-[#4ade80] border-[#166534]" : "bg-[#2d0000] text-[#f87171] border-[#7f1d1d]"
            }`}>
              {v.label}: {v.value}
            </span>
          ))}
        </div>
      )}

      {verdicts.filter((v) => v.comment).map((v, i) => (
        <p key={i} className="font-['Rubik',sans-serif] text-[12px] text-[#64748b] leading-[18px] mt-1">
          <span className="text-[#475569]">{v.label}: </span>{v.comment}
        </p>
      ))}

      {record.generalComments && (
        <p className="font-['Rubik',sans-serif] text-[13px] text-[#94a3b8] leading-[20px] mt-2 border-t border-[#1e293b] pt-2">
          {record.generalComments}
        </p>
      )}
    </div>
  )
}

// ── EC2 Server API ─────────────────────────────────────────────────────────────
async function sendToServer(record: object) {
  try {
    await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    })
  } catch {
    // Fail silently — localStorage שומר נתונים מקומית כגיבוי
  }
}

async function loadFromServer(): Promise<SavedRecord[]> {
  const res = await fetch("/api/feedback")
  if (!res.ok) throw new Error("Server error")
  return res.json()
}

// ── Google Sheets Webhook ──────────────────────────────────────────────────────
const SHEETS_WEBHOOK_URL = ""

async function sendToSheets(record: object) {
  if (!SHEETS_WEBHOOK_URL) return
  try {
    await fetch(SHEETS_WEBHOOK_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    })
  } catch {
    // Fail silently
  }
}

// ── JSON viewer modal ──────────────────────────────────────────────────────────
const LS_KEY = "moch-feedback-v1"

function JsonModal({ records, onClose, onImport }: {
  records: SavedRecord[]
  onClose: () => void
  onImport: (records: SavedRecord[]) => void
}) {
  const [importError, setImportError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const json = JSON.stringify(records, null, 2)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  const handleDownload = () => {
    const blob = new Blob([json], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `moch-feedback-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(json).catch(() => {})
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError("")
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string)
        if (!Array.isArray(parsed)) throw new Error("פורמט לא תקין — צפוי מערך")
        onImport(parsed as SavedRecord[])
        onClose()
      } catch (err) {
        setImportError(`שגיאה בקריאת הקובץ: ${(err as Error).message}`)
      }
    }
    reader.readAsText(file)
    // reset so same file can be re-imported
    e.target.value = ""
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.8)" }}
      onClick={onClose}
    >
      <div
        className="relative bg-[#0f172a] border border-[#334155] rounded-[16px] w-full max-w-[820px] max-h-[88vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1e293b] border-b border-[#334155] rounded-t-[16px] shrink-0">
          <div className="flex items-center gap-2">
            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="size-[30px] rounded-[8px] flex items-center justify-center text-[#64748b] hover:text-[#94a3b8] hover:bg-[#0f172a] transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M1 1L11 11M11 1L1 11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
              </svg>
            </button>
            {/* Import */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] border border-[#334155] text-[#64748b] hover:text-[#94a3b8] hover:border-[#475569] transition-colors font-['Rubik',sans-serif] text-[11px]"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1v7M3 5l3 3 3-3M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              ייבוא JSON
            </button>
            <input ref={fileInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImport} />
            {/* Copy */}
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] border border-[#334155] text-[#64748b] hover:text-[#94a3b8] hover:border-[#475569] transition-colors font-['Rubik',sans-serif] text-[11px]"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <rect x="1" y="3" width="7" height="8" rx="1" stroke="currentColor" strokeWidth="1.2"/>
                <path d="M4 3V2a1 1 0 011-1h5a1 1 0 011 1v7a1 1 0 01-1 1H9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              העתק
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-['Rubik',sans-serif] text-[12px] text-[#475569]">
              {records.length} רשומות
            </span>
            <span className="font-['Rubik',sans-serif] text-[13px] font-semibold text-[#94a3b8]">
              נתוני פידבק — JSON
            </span>
            {/* Download */}
            <button
              type="button"
              onClick={handleDownload}
              className="flex items-center gap-1.5 h-[30px] px-3 rounded-[8px] bg-[#0068f5] hover:bg-[#0057cc] transition-colors font-['Rubik',sans-serif] text-[11px] text-white"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1v7M3 5l3 3 3-3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
              </svg>
              הורד JSON
            </button>
          </div>
        </div>

        {/* Error */}
        {importError && (
          <div className="px-5 py-2 bg-[#2d0a0a] border-b border-[#7f1d1d] shrink-0">
            <span className="font-['Rubik',sans-serif] text-[12px] text-[#f87171]">{importError}</span>
          </div>
        )}

        {/* Empty state */}
        {records.length === 0 ? (
          <div className="flex-1 flex items-center justify-center">
            <p className="font-['Rubik',sans-serif] text-[13px] text-[#475569]">אין פידבקים שמורים עדיין</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <pre className="px-5 py-4 font-mono text-[11px] leading-[18px] text-[#94a3b8] whitespace-pre-wrap break-all">
              {json}
            </pre>
          </div>
        )}

        <div className="px-5 py-2.5 border-t border-[#1e293b] shrink-0 flex items-center justify-end gap-3">
          <span className="font-['Rubik',sans-serif] text-[10px] text-[#334155]">
            Esc לסגירה · נשמר בשרת EC2 + localStorage
          </span>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── Overview tab ──────────────────────────────────────────────────────────────
function OverviewTab({
  savedFeedbacks,
  onNavigate,
}: {
  savedFeedbacks: SavedRecord[]
  onNavigate: (index: number) => void
}) {
  const [filter, setFilter] = useState<string>("all")

  // Which reviewers have given feedback per item
  const matrix = EVALUATION_ITEMS.map((item) => {
    const records = savedFeedbacks.filter((r) => r.evaluationItemId === item.id)
    const reviewersDone = new Set(records.map((r) => r.reviewerName).filter(Boolean))
    return { item, reviewersDone }
  })

  // Filter: show items where the selected reviewer has NOT given feedback
  const filtered = filter === "all" ? matrix : matrix.filter((row) => !row.reviewersDone.has(filter))

  return (
    <div className="flex flex-col gap-4 pb-4" dir="rtl">
      {/* Filter by reviewer */}
      <div className="flex flex-col gap-2">
        <p className="font-['Rubik',sans-serif] text-[12px] text-[#64748b]">סנן לפי מומחה — הצג שאלות ללא פידבק:</p>
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setFilter("all")}
            className={`px-3 py-1 rounded-[8px] font-['Rubik',sans-serif] text-[12px] border transition-all ${
              filter === "all" ? "bg-[#1e3a5f] border-[#0068f5] text-white" : "bg-[#1e293b] border-[#334155] text-[#64748b]"
            }`}
          >
            כולם
          </button>
          {REVIEWERS.map((name) => {
            const color = REVIEWER_COLORS[name]
            const active = filter === name
            return (
              <button
                key={name}
                onClick={() => setFilter(active ? "all" : name)}
                className="flex items-center gap-2 px-3 py-1 rounded-[8px] border transition-all font-['Rubik',sans-serif] text-[12px]"
                style={{
                  borderColor: active ? color : "#334155",
                  backgroundColor: active ? `${color}22` : "#1e293b",
                  color: active ? color : "#64748b",
                }}
              >
                <div className="size-[14px] rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: active ? color : "#334155" }}>
                  <span className="text-white text-[9px] font-bold">{name[0]}</span>
                </div>
                {name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Items grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-6">
          <p className="font-['Rubik',sans-serif] text-[13px] text-[#475569]">
            {filter !== "all" ? `${filter} נתן/ה פידבק על כל השאלות ✓` : "אין שאלות"}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filtered.map(({ item, reviewersDone }, i) => {
            const globalIndex = EVALUATION_ITEMS.findIndex((e) => e.id === item.id)
            const shortQ = item.question.length > 80 ? item.question.slice(0, 80) + "..." : item.question
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(globalIndex)}
                className="bg-[#0f172a] border border-[#1e293b] hover:border-[#0068f5] rounded-[8px] p-4 text-right transition-colors w-full"
                dir="rtl"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="font-['Rubik',sans-serif] text-[10px] text-[#475569] bg-[#1e293b] px-2 py-0.5 rounded-full shrink-0">
                    {item.id}
                  </span>
                  <p className="font-['Rubik',sans-serif] text-[12px] text-[#94a3b8] leading-[18px] flex-1">{shortQ}</p>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {REVIEWERS.map((name) => {
                    const done = reviewersDone.has(name)
                    const color = REVIEWER_COLORS[name]
                    return (
                      <span
                        key={name}
                        className="flex items-center gap-1 text-[11px] font-['Rubik',sans-serif] px-2 py-0.5 rounded-full border"
                        style={done
                          ? { backgroundColor: `${color}22`, color, borderColor: `${color}55` }
                          : { backgroundColor: "#1e293b", color: "#475569", borderColor: "#334155" }
                        }
                      >
                        {done ? "✓" : "○"} {name}
                      </span>
                    )
                  })}
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Home screen ───────────────────────────────────────────────────────────────
const REVIEWER_EMOJI: Record<string, string> = {
  אודיה: "🌿",
  יעקב: "⚡",
  משה: "🔥",
  שני: "✨",
}

function FeedbackHome({
  savedFeedbacks,
  total,
  onEnter,
  onViewOld,
  jsonModalOpen,
  onOpenJson,
}: {
  savedFeedbacks: SavedRecord[]
  total: number
  onEnter: (name: string) => void
  onViewOld: (name: string) => void
  jsonModalOpen: boolean
  onOpenJson: () => void
}) {
  const totalAnswered = new Set(savedFeedbacks.map((r) => r.evaluationItemId)).size
  const totalRecords = savedFeedbacks.length
  const totalPct = total > 0 ? Math.round((totalAnswered / total) * 100) : 0

  const perReviewer = REVIEWERS.map((name) => ({
    name,
    count: new Set(
      savedFeedbacks.filter((r) => r.reviewerName === name).map((r) => r.evaluationItemId)
    ).size,
    color: REVIEWER_COLORS[name],
    emoji: REVIEWER_EMOJI[name] ?? "👤",
  }))

  return (
    <div
      className="flex flex-col min-h-0 flex-1 overflow-y-auto"
      style={{ background: "linear-gradient(160deg, #0a1628 0%, #0f172a 60%, #0c1524 100%)" }}
      dir="rtl"
    >
      {/* Top bar */}
      <div className="flex items-center justify-between px-8 pt-10 pb-2">
        <div>
          <h1 className="font-['Rubik',sans-serif] text-[22px] font-bold text-white leading-tight">
            ממשק פידבק
          </h1>
          <p className="font-['Rubik',sans-serif] text-[13px] text-[#64748b] mt-0.5">
            משרד הבינוי והשיכון — הערכת מענות מערכת
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenJson}
          className="flex items-center gap-2 h-[34px] px-4 rounded-[8px] border border-[#334155] text-[#64748b] hover:text-[#94a3b8] hover:border-[#475569] transition-colors font-['Rubik',sans-serif] text-[12px]"
        >
          <svg width="13" height="13" viewBox="0 0 11 11" fill="none">
            <rect x="1" y="1" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.1"/>
            <path d="M3 4.5L2 5.5L3 6.5M8 4.5L9 5.5L8 6.5M6 3.5L5 7.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
          </svg>
          JSON
          {totalRecords > 0 && (
            <span className="bg-[#0068f5] text-white rounded-full px-1.5 text-[10px] font-bold leading-[18px]">
              {totalRecords}
            </span>
          )}
        </button>
      </div>

      {/* Overall summary card */}
      <div className="mx-8 mt-6 rounded-[14px] border border-[#1e3a5f] bg-[#0c1e33] p-5">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="font-['Rubik',sans-serif] text-[12px] text-[#64748b] mb-0.5">סיכום כולל</p>
            <p className="font-['Rubik',sans-serif] text-[24px] font-bold text-white leading-none">
              {totalAnswered}
              <span className="text-[14px] font-normal text-[#475569] mr-1">/ {total} שאלות</span>
            </p>
            <p className="font-['Rubik',sans-serif] text-[11px] text-[#475569] mt-1">
              {totalRecords} פידבקים שנשמרו
            </p>
          </div>
          <span className="font-['Rubik',sans-serif] text-[28px] font-bold text-[#1e3a5f]">
            {totalPct}%
          </span>
        </div>
        <div className="h-[8px] bg-[#0f172a] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${totalPct}%`,
              backgroundImage: "linear-gradient(90deg, #0068f5 0%, #60a5fa 100%)",
            }}
          />
        </div>
        {/* Per-reviewer mini bars */}
        <div className="mt-3 flex gap-3">
          {perReviewer.map(({ name, count, color }) => (
            <div key={name} className="flex-1 flex flex-col gap-1">
              <div className="h-[3px] bg-[#0f172a] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${total > 0 ? (count / total) * 100 : 0}%`, backgroundColor: color }}
                />
              </div>
              <span className="font-['Rubik',sans-serif] text-[9px] text-center" style={{ color }}>
                {name[0]}·{count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviewer cards grid */}
      <div className="grid grid-cols-2 gap-4 mx-8 mt-5 pb-10">
        {perReviewer.map(({ name, count, color, emoji }) => {
          const pct = total > 0 ? (count / total) * 100 : 0
          const remaining = total - count
          return (
            <div
              key={name}
              className="rounded-[16px] border p-5 flex flex-col gap-4 transition-all duration-200"
              style={{ borderColor: `${color}40`, backgroundColor: `${color}0d` }}
            >
              {/* Avatar + name */}
              <div className="flex items-center gap-3">
                <div
                  className="size-[52px] rounded-full flex items-center justify-center shrink-0 text-[22px] shadow-lg"
                  style={{ backgroundColor: `${color}30`, border: `2px solid ${color}60` }}
                >
                  {emoji}
                </div>
                <div>
                  <p className="font-['Rubik',sans-serif] text-[16px] font-bold text-white">{name}</p>
                  <p className="font-['Rubik',sans-serif] text-[11px] text-[#64748b]">נותן/ת פידבק</p>
                </div>
              </div>

              {/* Progress */}
              <div>
                <div className="flex items-baseline justify-between mb-1.5">
                  <span className="font-['Rubik',sans-serif] text-[11px] text-[#64748b]">
                    {remaining > 0 ? `נותרו ${remaining} שאלות` : "✓ הושלם!"}
                  </span>
                  <span className="font-['Rubik',sans-serif] text-[13px] font-bold" style={{ color }}>
                    {count}
                    <span className="text-[11px] font-normal text-[#475569]">/{total}</span>
                  </span>
                </div>
                <div className="h-[6px] bg-[#0f172a] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 mt-auto">
                <button
                  type="button"
                  onClick={() => onEnter(name)}
                  className="w-full h-[36px] rounded-[8px] font-['Rubik',sans-serif] text-[13px] font-medium text-white transition-all hover:opacity-90 flex items-center justify-center gap-2"
                  style={{ backgroundColor: color }}
                >
                  {remaining > 0 ? "המשך לתת פידבק" : "צפה בשאלות"}
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M9 7H5M5 7L7 5M5 7L7 9" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                {count > 0 && (
                  <button
                    type="button"
                    onClick={() => onViewOld(name)}
                    className="w-full h-[30px] rounded-[8px] font-['Rubik',sans-serif] text-[11px] transition-all border"
                    style={{ borderColor: `${color}40`, color: `${color}cc`, backgroundColor: "transparent" }}
                  >
                    צפה ב-{count} פידבקים שנתתי
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Progress panel (single reviewer) ─────────────────────────────────────────
function ProgressPanel({
  savedFeedbacks,
  reviewer,
  total,
}: {
  savedFeedbacks: SavedRecord[]
  reviewer: string
  total: number
}) {
  const color = REVIEWER_COLORS[reviewer] ?? "#0068f5"
  const count = new Set(
    savedFeedbacks.filter((r) => r.reviewerName === reviewer).map((r) => r.evaluationItemId)
  ).size
  const pct = total > 0 ? (count / total) * 100 : 0
  const remaining = total - count

  return (
    <div className="px-4 py-3 border-b border-[#1e293b] shrink-0">
      <div className="flex items-center gap-3">
        <div
          className="size-[32px] rounded-full flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${color}30`, border: `1.5px solid ${color}60` }}
        >
          <span className="font-bold text-[13px] font-['Rubik',sans-serif]" style={{ color }}>
            {reviewer[0]}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between mb-1">
            <span className="font-['Rubik',sans-serif] text-[13px] font-medium text-white">{reviewer}</span>
            <span className="font-['Rubik',sans-serif] text-[11px] font-mono" style={{ color }}>
              {count}
              <span className="text-[#475569]">/{total}</span>
              <span className="text-[#334155] mr-1.5">
                {remaining > 0 ? ` · נותרו ${remaining}` : " · הושלם ✓"}
              </span>
            </span>
          </div>
          <div className="h-[5px] bg-[#1e293b] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: color }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export function FeedbackPage() {
  const [screen, setScreen] = useState<"home" | "form">("home")
  const [formMode, setFormMode] = useState<"new" | "review">("new")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [navInput, setNavInput] = useState("1")
  const [reviewer, setReviewer] = useState<string>("")
  const [savedFeedbacks, setSavedFeedbacks] = useState<SavedRecord[]>(() => {
    try {
      const stored = localStorage.getItem(LS_KEY)
      return stored ? (JSON.parse(stored) as SavedRecord[]) : []
    } catch {
      return []
    }
  })
  const [firestoreLoaded, setFirestoreLoaded] = useState(false)
  const [activeTab, setActiveTab] = useState<"form" | "overview">("form")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [jsonModalOpen, setJsonModalOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const [panelWidth, setPanelWidth] = useState(420)

  // טעינה מהשרת באתחול — מקור האמת הוא ה-EC2 server
  useEffect(() => {
    loadFromServer()
      .then((remote) => {
        if (remote.length === 0) return
        setSavedFeedbacks(remote)
        // sync server data to localStorage as local cache
        try { localStorage.setItem(LS_KEY, JSON.stringify(remote)) } catch { /* quota */ }
        setFirestoreLoaded(true)
      })
      .catch(() => {
        // שרת לא זמין — ממשיכים עם localStorage כגיבוי
        loadAllFeedbacks()
          .then((remote) => {
            if (remote.length === 0) return
            setSavedFeedbacks((local) => {
              const localIds = new Set(local.map((r) => r.id))
              const remoteNew = (remote as SavedRecord[]).filter((r) => !localIds.has(r.id))
              return [...remoteNew, ...local]
            })
            setFirestoreLoaded(true)
          })
          .catch(() => { /* ממשיכים עם localStorage */ })
      })
  }, [])

  // Auto-persist to localStorage on every change
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(savedFeedbacks))
    } catch { /* quota exceeded */ }
  }, [savedFeedbacks])

  // מדכא warning על firestoreLoaded — ישמש בעתיד לסינדיקטור טעינה
  void firestoreLoaded

  const item = EVALUATION_ITEMS[currentIndex]
  const total = EVALUATION_ITEMS.length

  // Resizable drag handle
  const handleDragStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    const onMove = (ev: MouseEvent) => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      setPanelWidth(Math.max(300, Math.min(700, rect.right - ev.clientX)))
    }
    const onUp = () => {
      document.removeEventListener("mousemove", onMove)
      document.removeEventListener("mouseup", onUp)
    }
    document.addEventListener("mousemove", onMove)
    document.addEventListener("mouseup", onUp)
  }, [])

  // Filtered indices based on mode + reviewer
  const reviewerAnsweredIds = new Set(
    savedFeedbacks.filter((r) => r.reviewerName === reviewer).map((r) => r.evaluationItemId)
  )
  const filteredIndices = formMode === "review"
    ? EVALUATION_ITEMS.map((it, i) => reviewerAnsweredIds.has(it.id) ? i : -1).filter((i) => i !== -1)
    : EVALUATION_ITEMS.map((it, i) => !reviewerAnsweredIds.has(it.id) ? i : -1).filter((i) => i !== -1)
  const filteredPos = filteredIndices.indexOf(currentIndex)

  const navigate = (index: number, autoEdit = false) => {
    setCurrentIndex(index)
    setNavInput(String(index + 1))
    setActiveTab("form")
    if (autoEdit || formMode === "review") {
      const evalId = EVALUATION_ITEMS[index]?.id
      const existing = savedFeedbacks.find(
        (r) => r.reviewerName === reviewer && r.evaluationItemId === evalId
      )
      setEditingId(existing?.id ?? null)
    } else {
      setEditingId(null)
    }
  }

  const navigateFiltered = (dir: "prev" | "next") => {
    if (filteredIndices.length === 0) return
    let pos = filteredPos === -1
      ? (dir === "next" ? 0 : filteredIndices.length - 1)
      : dir === "next"
        ? Math.min(filteredIndices.length - 1, filteredPos + 1)
        : Math.max(0, filteredPos - 1)
    navigate(filteredIndices[pos], formMode === "review")
  }

  const getFirstUnansweredIndex = (name: string) => {
    const answered = new Set(
      savedFeedbacks.filter((r) => r.reviewerName === name).map((r) => r.evaluationItemId)
    )
    const idx = EVALUATION_ITEMS.findIndex((it) => !answered.has(it.id))
    return idx === -1 ? 0 : idx
  }

  const handleEnterForm = (name: string) => {
    setReviewer(name)
    setFormMode("new")
    const idx = getFirstUnansweredIndex(name)
    setCurrentIndex(idx)
    setNavInput(String(idx + 1))
    setEditingId(null)
    setScreen("form")
  }

  const handleViewOld = (name: string) => {
    setReviewer(name)
    setFormMode("review")
    const answered = new Set(
      savedFeedbacks.filter((r) => r.reviewerName === name).map((r) => r.evaluationItemId)
    )
    const idx = EVALUATION_ITEMS.findIndex((it) => answered.has(it.id))
    const safeIdx = idx === -1 ? 0 : idx
    setCurrentIndex(safeIdx)
    setNavInput(String(safeIdx + 1))
    const evalId = EVALUATION_ITEMS[safeIdx]?.id
    const existing = savedFeedbacks.find(
      (r) => r.reviewerName === name && r.evaluationItemId === evalId
    )
    setEditingId(existing?.id ?? null)
    setScreen("form")
  }

  const handleSubmit = (state: FeedbackFormState) => {
    if (editingId) {
      const existing = savedFeedbacks.find((r) => r.id === editingId)
      const updatedRecord: SavedRecord = {
        ...existing,
        ...state,
        id: editingId,
        reviewerName: reviewer,
        updatedAt: new Date().toISOString(),
      } as SavedRecord
      setSavedFeedbacks((prev) =>
        prev.map((r) => r.id === editingId ? updatedRecord : r)
      )
      // שמירת העדכון בשרת EC2 — POST ידרוס את הרשומה הקיימת לפי ID
      sendToServer(updatedRecord)
      // עדכון ב-Firestore אם יש מזהה
      if (existing?._firestoreId) {
        updateFeedback(existing._firestoreId, updatedRecord as Record<string, unknown>).catch(() => {})
      }
      setEditingId(null)
    } else {
      const resolvedMain = state.correctedMainTopic
        ? TOPICS_DATA.find((t) => t.code === state.correctedMainTopic)
        : undefined
      const resolvedSub = resolvedMain && state.correctedSubTopic
        ? resolvedMain.subtopics.find((s) => s.code === state.correctedSubTopic)
        : undefined

      const mismatch = getFormMismatch(item)

      const record: SavedRecord = {
        id: Date.now().toString(),
        evaluationItemId: item.id,
        question: item.question,
        rawAnswer: item.rawAnswer,
        systemActionType: item.actionType,
        reasoning: item.reasoning,
        topicDescription: item.topicDescription,
        reviewerName: reviewer,
        actionCorrect: state.actionCorrect || undefined,
        actionShouldBe: state.actionShouldBe || undefined,
        actionComment: state.actionComment,
        mainTopicCorrect: state.mainTopicCorrect || undefined,
        mainTopicComment: state.mainTopicComment,
        correctedMainTopic: state.correctedMainTopic || undefined,
        correctedMainTopicName: resolvedMain?.name,
        correctedSubTopic: state.correctedSubTopic || undefined,
        correctedSubTopicName: resolvedSub?.name,
        formMainCode: mismatch.formMainCode ?? undefined,
        formSubCode: mismatch.formSubCode ?? undefined,
        formMainTopicName: mismatch.formMainName ?? undefined,
        formSubTopicName: mismatch.formSubName ?? undefined,
        classifiedMainCode: mismatch.classifiedMainCode ?? undefined,
        classifiedSubCode: mismatch.classifiedSubCode ?? undefined,
        formTopicMismatch: mismatch.hasMismatch || undefined,
        formTopicMismatchNote: mismatch.note || undefined,
        additionalTopicsCorrect: state.additionalTopicsCorrect || undefined,
        additionalTopicsComment: state.additionalTopicsComment,
        infoPagesCorrect: state.infoPagesCorrect || undefined,
        infoPagesComment: state.infoPagesComment,
        contactFormCorrect: state.contactFormCorrect || undefined,
        contactFormComment: state.contactFormComment,
        reasoningComment: state.reasoningComment,
        topicDescriptionComment: state.topicDescriptionComment,
        clarificationText: state.clarificationText,
        generalComments: state.generalComments,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      setSavedFeedbacks((prev) => [record, ...prev])
      // שמירה בשרת EC2 — מקור האמת הראשי
      sendToServer(record)
      // שמירה ב-Firestore כגיבוי נוסף
      saveFeedback(record as Record<string, unknown>)
        .then((firestoreId) => {
          setSavedFeedbacks((prev) =>
            prev.map((r) => r.id === record.id ? { ...r, _firestoreId: firestoreId } : r)
          )
        })
        .catch(() => {
          // Firebase לא זמין — EC2 ו-localStorage שומרים את הנתונים
        })
    }
  }

  const editingRecord = editingId ? savedFeedbacks.find((r) => r.id === editingId) : null
  const editInitialState: FeedbackFormState | null = editingRecord
    ? {
        reviewerName: editingRecord.reviewerName ?? "",
        actionCorrect: editingRecord.actionCorrect ?? "",
        actionShouldBe: editingRecord.actionShouldBe ?? "",
        actionComment: editingRecord.actionComment ?? "",
        mainTopicCorrect: editingRecord.mainTopicCorrect ?? "",
        mainTopicComment: editingRecord.mainTopicComment ?? "",
        correctedMainTopic: editingRecord.correctedMainTopic ?? "",
        correctedSubTopic: editingRecord.correctedSubTopic ?? "",
        additionalTopicsCorrect: editingRecord.additionalTopicsCorrect ?? "",
        additionalTopicsComment: editingRecord.additionalTopicsComment ?? "",
        infoPagesCorrect: editingRecord.infoPagesCorrect ?? "",
        infoPagesComment: editingRecord.infoPagesComment ?? "",
        contactFormCorrect: editingRecord.contactFormCorrect ?? "",
        contactFormComment: editingRecord.contactFormComment ?? "",
        reasoningComment: editingRecord.reasoningComment ?? "",
        topicDescriptionComment: editingRecord.topicDescriptionComment ?? "",
        clarificationText: editingRecord.clarificationText ?? "",
        generalComments: editingRecord.generalComments ?? "",
      }
    : null

  const currentItemFeedbacks = savedFeedbacks.filter((r) => r.evaluationItemId === item.id)

  const sharedModal = jsonModalOpen && (
    <JsonModal
      records={savedFeedbacks}
      onClose={() => setJsonModalOpen(false)}
      onImport={(imported) => setSavedFeedbacks(imported)}
    />
  )

  // ── HOME SCREEN ────────────────────────────────────────────────────────────
  if (screen === "home") {
    return (
      <div className="flex flex-col overflow-hidden" style={{ height: "100dvh", background: "#0a1628" }}>
        <FeedbackHeader />
        {sharedModal}
        <FeedbackHome
          savedFeedbacks={savedFeedbacks}
          total={total}
          onEnter={handleEnterForm}
          onViewOld={handleViewOld}
          jsonModalOpen={jsonModalOpen}
          onOpenJson={() => setJsonModalOpen(true)}
        />
      </div>
    )
  }

  // ── FORM SCREEN ────────────────────────────────────────────────────────────
  return (
    <div className="bg-[#eef1f6] flex flex-col overflow-hidden" style={{ height: "100dvh" }}>
      <FeedbackHeader />
      {sharedModal}
      <div ref={containerRef} className="flex-1 flex flex-row min-h-0" style={{ direction: "ltr" }}>

        {/* ── LEFT: Product preview ───────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-h-0 min-w-0">
          {/* Browser chrome */}
          <div className="bg-[#dde1e8] px-3 py-2 flex items-center gap-3 border-b border-[#c8cdd7] shrink-0">
            <div className="flex gap-[5px]">
              <div className="size-[11px] rounded-full bg-[#ff5f57]" />
              <div className="size-[11px] rounded-full bg-[#febc2e]" />
              <div className="size-[11px] rounded-full bg-[#28c840]" />
            </div>
            <div className="flex-1 bg-white/80 rounded-[4px] px-3 py-1 flex items-center justify-center gap-2">
              <div className="size-[7px] rounded-full bg-[#28c840] shrink-0" />
              <span className="font-['Rubik',sans-serif] text-[11px] text-[#6b7280] select-none">
                moch.gov.il — מערכת פניות ציבור
              </span>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto bg-[#F1F5FB]" style={{ overscrollBehavior: "none" }}>
            <AnswerPreview key={item.id} item={item} />
          </div>
        </div>

        {/* ── Drag handle ─────────────────────────────────────────────────── */}
        <div
          className="w-[5px] shrink-0 bg-[#1e293b] hover:bg-[#0068f5] cursor-col-resize transition-colors"
          onMouseDown={handleDragStart}
        />

        {/* ── RIGHT: Feedback panel ────────────────────────────────────────── */}
        <div
          className="flex flex-col min-h-0 bg-[#0f172a] border-r border-[#1e293b]"
          style={{ width: panelWidth, direction: "rtl" }}
        >
          {/* Panel header */}
          <div className="bg-[#1e293b] px-4 py-3 flex items-center gap-2 shrink-0 border-b border-[#0f172a]">
            <button
              type="button"
              onClick={() => setScreen("home")}
              title="חזרה לדף הבית"
              className="flex items-center justify-center size-[26px] rounded-[6px] bg-[#0f172a] hover:bg-[#334155] transition-colors shrink-0"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path d="M1.5 6.5L6.5 2L11.5 6.5" stroke="#94a3b8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 5.2V11H5.5V8.5H7.5V11H10V5.2" stroke="#94a3b8" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <ClipboardCheck size={14} className="text-[#94a3b8]" />
            <span className="font-['Rubik',sans-serif] text-[13px] text-white font-medium">טופס הערכה</span>
            <span className="font-['Rubik',sans-serif] text-[11px] text-[#475569] mr-auto">לשימוש מומחי תחום</span>
            {/* JSON button */}
            <button
              type="button"
              onClick={() => setJsonModalOpen(true)}
              title="צפה/הורד JSON"
              className="flex items-center gap-1.5 h-[26px] px-2.5 rounded-[6px] border border-[#334155] text-[#64748b] hover:text-[#94a3b8] hover:border-[#475569] transition-colors font-['Rubik',sans-serif] text-[10px] font-mono shrink-0"
            >
              <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                <rect x="1" y="1" width="9" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.1"/>
                <path d="M3 4.5L2 5.5L3 6.5M8 4.5L9 5.5L8 6.5M6 3.5L5 7.5" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/>
              </svg>
              JSON
              {savedFeedbacks.length > 0 && (
                <span className="bg-[#0068f5] text-white rounded-full px-1.5 text-[9px] font-sans font-bold leading-none py-0.5">
                  {savedFeedbacks.length}
                </span>
              )}
            </button>
          </div>

          {/* ── Mode badge + navigation ──────────────────────────────────────── */}
          <div className="px-4 pt-2.5 pb-1 shrink-0 flex items-center justify-center gap-2">
            <span
              className="font-['Rubik',sans-serif] text-[10px] px-2 py-0.5 rounded-full border"
              style={formMode === "review"
                ? { backgroundColor: "#7c3aed18", color: "#a78bfa", borderColor: "#7c3aed44" }
                : { backgroundColor: "#05596918", color: "#34d399", borderColor: "#05966944" }
              }
            >
              {formMode === "review"
                ? `✎ עריכת פידבקים · ${filteredIndices.length} שאלות`
                : `+ שאלות חדשות · ${filteredIndices.length} נותרו`
              }
            </span>
          </div>
          <div className="px-4 pb-3 border-b border-[#1e293b] shrink-0 flex items-center justify-between gap-3">
            <button
              onClick={() => navigateFiltered("prev")}
              disabled={filteredIndices.length === 0 || filteredPos <= 0}
              className="flex items-center justify-center size-[30px] rounded-[8px] bg-[#1e293b] hover:bg-[#334155] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={16} className="text-[#94a3b8]" />
            </button>

            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  max={total}
                  value={navInput}
                  onChange={(e) => setNavInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const val = parseInt(navInput)
                      if (!isNaN(val) && val >= 1 && val <= total) navigate(val - 1)
                      else setNavInput(String(currentIndex + 1))
                      ;(e.target as HTMLInputElement).blur()
                    }
                  }}
                  onBlur={() => {
                    const val = parseInt(navInput)
                    if (!isNaN(val) && val >= 1 && val <= total) navigate(val - 1)
                    else setNavInput(String(currentIndex + 1))
                  }}
                  className="w-[48px] text-center bg-[#1e293b] border border-[#334155] rounded-[6px] px-1 py-0.5 font-['Rubik',sans-serif] text-[12px] text-white focus:outline-none focus:border-[#0068f5] [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />
                <span className="font-['Rubik',sans-serif] text-[11px] text-[#475569]">/ {total}</span>
              </div>
              <span className="font-['Rubik',sans-serif] text-[10px] text-[#334155] font-mono">{item.id}</span>
            </div>

            <button
              onClick={() => navigateFiltered("next")}
              disabled={filteredIndices.length === 0 || filteredPos >= filteredIndices.length - 1}
              className="flex items-center justify-center size-[30px] rounded-[8px] bg-[#1e293b] hover:bg-[#334155] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={16} className="text-[#94a3b8]" />
            </button>
          </div>

          {/* ── Progress + reviewer selector ────────────────────────────────── */}
          <ProgressPanel
            savedFeedbacks={savedFeedbacks}
            reviewer={reviewer}
            total={total}
          />

          {/* ── Scrollable content ──────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto px-4 py-4 bg-[#0f172a]" style={{ overscrollBehavior: "none" }}>
            <div className="flex flex-col gap-6">
              <FeedbackForm
                key={`${item.id}-${editingId ?? "new"}`}
                item={item}
                reviewerName={reviewer}
                initialState={editInitialState}
                editMode={!!editingId}
                onSubmit={handleSubmit}
                onCancelEdit={() => setEditingId(null)}
                onDelete={editingId ? () => {
                  setSavedFeedbacks((prev) => prev.filter((r) => r.id !== editingId))
                  setEditingId(null)
                } : undefined}
              />

              {/* Saved feedbacks for current item — hidden in review mode (already editing inline) */}
              {formMode === "new" && currentItemFeedbacks.length > 0 && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-px bg-[#1e293b]" />
                    <span className="font-['Rubik',sans-serif] text-[11px] text-[#475569] shrink-0">
                      פידבקים שנשמרו ({currentItemFeedbacks.length})
                    </span>
                    <div className="flex-1 h-px bg-[#1e293b]" />
                  </div>
                  {currentItemFeedbacks.map((rec) => (
                    <SavedFeedbackCard
                      key={rec.id}
                      record={rec}
                      onEdit={() => {
                        setEditingId(rec.id)
                        if (rec.reviewerName && REVIEWERS.includes(rec.reviewerName)) {
                          setReviewer(rec.reviewerName)
                        }
                      }}
                      onDelete={() => setSavedFeedbacks((prev) => prev.filter((r) => r.id !== rec.id))}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

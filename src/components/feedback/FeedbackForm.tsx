import { useState, useEffect } from "react"
import { createPortal } from "react-dom"
import type { ActionType, EvaluationItem, FeedbackFormState } from "../../types/feedback"
import { ACTION_META, ACTION_STRUCTURED_PROMPT } from "../../types/feedback"
import { FeedbackSection } from "./FeedbackSection"
import { TopicSelector } from "./TopicSelector"
import { getFormMismatch } from "../../utils/formMismatch"

interface FeedbackFormProps {
  item: EvaluationItem
  reviewerName: string
  initialState?: FeedbackFormState | null
  editMode?: boolean
  onSubmit: (state: FeedbackFormState) => void
  onCancelEdit?: () => void
  onDelete?: () => void
}

const EMPTY: FeedbackFormState = {
  reviewerName: "",
  actionCorrect: "",
  actionShouldBe: "",
  actionComment: "",
  mainTopicCorrect: "",
  mainTopicComment: "",
  correctedMainTopic: "",
  correctedSubTopic: "",
  additionalTopicsCorrect: "",
  additionalTopicsComment: "",
  infoPagesCorrect: "",
  infoPagesComment: "",
  contactFormCorrect: "",
  contactFormComment: "",
  reasoningComment: "",
  topicDescriptionComment: "",
  clarificationText: "",
  generalComments: "",
}

const ALL_ACTION_TYPES: ActionType[] = ["route", "clarification-options", "open-clarification", "generic"]

// ── Fullscreen modal ──────────────────────────────────────────────────────────
function FullscreenModal({ title, text, commentValue, commentPlaceholder, onCommentChange, onClose }: {
  title: string
  text: string
  commentValue: string
  commentPlaceholder: string
  onCommentChange: (v: string) => void
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-6"
      style={{ backgroundColor: "rgba(0,0,0,0.75)" }}
      onClick={onClose}
    >
      <div
        className="relative bg-[#0f172a] border border-[#334155] rounded-[16px] w-full max-w-[760px] max-h-[90vh] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#1e293b] border-b border-[#334155] rounded-t-[16px] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="size-[32px] rounded-[8px] flex items-center justify-center text-[#64748b] hover:text-[#94a3b8] hover:bg-[#0f172a] transition-colors"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            </svg>
          </button>
          <span className="font-['Rubik',sans-serif] text-[13px] font-semibold text-[#94a3b8] uppercase tracking-wider">
            {title}
          </span>
        </div>
        {/* Modal body — text */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          <p className="font-['Rubik',sans-serif] text-[15px] text-[#cbd5e1] leading-[26px] text-right whitespace-pre-wrap" dir="rtl">
            {text}
          </p>
        </div>
        {/* Comment area inside modal */}
        <div className="px-6 py-4 border-t border-[#1e293b] shrink-0 flex flex-col gap-2">
          <label className="font-['Rubik',sans-serif] text-[12px] text-[#64748b] text-right" dir="rtl">הערות</label>
          <textarea
            value={commentValue}
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder={commentPlaceholder}
            dir="rtl"
            rows={3}
            className="w-full resize-none bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-2 font-['Rubik',sans-serif] text-[13px] text-[#e2e8f0] placeholder:text-[#475569] leading-[22px] focus:outline-none focus:border-[#0068f5] transition-colors"
          />
          <span className="font-['Rubik',sans-serif] text-[11px] text-[#475569] text-right" dir="rtl">לסגירה לחץ Esc או לחץ מחוץ לחלון</span>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── Text preview box with expand button ───────────────────────────────────────
function TextPreviewBox({ title, text, commentValue, commentPlaceholder, onCommentChange }: {
  title: string
  text: string
  commentValue: string
  commentPlaceholder: string
  onCommentChange: (v: string) => void
}) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="rounded-[10px] border border-[#334155] bg-[#0f172a] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1e293b] border-b border-[#334155]">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          title="הצג במסך מלא"
          className="flex items-center gap-1.5 text-[#64748b] hover:text-[#94a3b8] transition-colors"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M1 5V1.5A0.5 0.5 0 011.5 1H5M8 1H11.5A0.5 0.5 0 0112 1.5V5M12 8V11.5A0.5 0.5 0 0111.5 12H8M5 12H1.5A0.5 0.5 0 011 11.5V8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <span className="font-['Rubik',sans-serif] text-[11px]">הרחב</span>
        </button>
        <span className="font-['Rubik',sans-serif] text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wider">
          {title}
        </span>
      </div>

      <div className="px-4 py-3 flex flex-col gap-3">
        {/* Preview box */}
        <div className="bg-[#1e293b] rounded-[8px] px-3 py-3 max-h-[140px] overflow-y-auto cursor-pointer hover:bg-[#243349] transition-colors" onClick={() => setModalOpen(true)}>
          <p className="font-['Rubik',sans-serif] text-[13px] text-[#94a3b8] leading-[22px] text-right whitespace-pre-wrap" dir="rtl">
            {text}
          </p>
        </div>
        {/* Comment */}
        <div className="flex flex-col gap-1.5">
          <label className="font-['Rubik',sans-serif] text-[12px] text-[#64748b]">הערות</label>
          <textarea
            value={commentValue}
            onChange={(e) => onCommentChange(e.target.value)}
            placeholder={commentPlaceholder}
            dir="rtl"
            rows={2}
            className="w-full resize-none bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-2 font-['Rubik',sans-serif] text-[13px] text-[#e2e8f0] placeholder:text-[#475569] leading-[22px] focus:outline-none focus:border-[#0068f5] transition-colors"
          />
        </div>
      </div>

      {modalOpen && (
        <FullscreenModal
          title={title}
          text={text}
          commentValue={commentValue}
          commentPlaceholder={commentPlaceholder}
          onCommentChange={onCommentChange}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}

// ── Action eval section ───────────────────────────────────────────────────────
function ActionEvalSection({
  actionType,
  correct,
  shouldBe,
  comment,
  onCorrectChange,
  onShouldBeChange,
  onCommentChange,
}: {
  actionType: ActionType
  correct: string
  shouldBe: string
  comment: string
  onCorrectChange: (v: string) => void
  onShouldBeChange: (v: string) => void
  onCommentChange: (v: string) => void
}) {
  const [showInfo, setShowInfo] = useState(false)
  const meta = ACTION_META[actionType]

  return (
    <div className="rounded-[10px] border border-[#334155] bg-[#0f172a] overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#1e293b] border-b border-[#334155]">
        <div className="flex items-center gap-2">
          <span className="font-['Rubik',sans-serif] text-[12px] font-semibold text-[#94a3b8] uppercase tracking-wider">
            פעולת המערכת
          </span>
          <button
            type="button"
            onClick={() => setShowInfo(v => !v)}
            className="size-[18px] rounded-full border border-[#475569] flex items-center justify-center text-[#64748b] hover:text-[#94a3b8] hover:border-[#64748b] transition-colors shrink-0"
            title="הסבר על סוגי פעולות"
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M5 4.5V7M5 3h.005" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
              <circle cx="5" cy="5" r="4.4" stroke="currentColor" strokeWidth="0.8"/>
            </svg>
          </button>
        </div>
        {/* Badge */}
        <span
          className="px-2.5 py-1 rounded-full text-[11px] font-semibold font-['Rubik',sans-serif]"
          style={{ color: meta.color, backgroundColor: meta.bg, border: `1px solid ${meta.border}` }}
        >
          {meta.label}
        </span>
      </div>

      {/* Info tooltip panel */}
      {showInfo && (
        <div className="px-4 py-3 bg-[#0f172a] border-b border-[#1e293b]">
          <p className="font-['Rubik',sans-serif] text-[12px] text-[#94a3b8] leading-[20px]">{meta.description}</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {ALL_ACTION_TYPES.map(at => {
              const m = ACTION_META[at]
              return (
                <div key={at} className="flex items-start gap-2 rounded-[6px] px-2 py-1.5" style={{ backgroundColor: m.bg }}>
                  <span className="font-['Rubik',sans-serif] text-[10px] font-semibold leading-[16px]" style={{ color: m.color }}>
                    {m.labelShort}
                  </span>
                  <span className="font-['Rubik',sans-serif] text-[10px] leading-[16px]" style={{ color: m.color, opacity: 0.75 }}>
                    — {m.description.split(' — ')[1]?.split('—')[0] ?? ''}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Eval row */}
      <div className="px-4 py-3 flex flex-col gap-3">
        <p className="font-['Rubik',sans-serif] text-[13px] text-[#e2e8f0]">
          האם המערכת ביצעה את הפעולה הנכונה?
        </p>
        <div className="flex gap-2">
          {(["נכון", "לא נכון"] as const).map(v => (
            <button
              key={v}
              type="button"
              onClick={() => { if (correct === v) { onCorrectChange(""); } else { onCorrectChange(v); if (v === "נכון") { onShouldBeChange(""); onCommentChange(""); } } }}
              className="flex-1 h-[36px] rounded-[8px] flex items-center justify-center gap-1.5 font-['Rubik',sans-serif] text-[13px] font-medium transition-all border"
              style={correct === v ? (v === "נכון"
                ? { backgroundColor: "#052e16", borderColor: "#166534", color: "#4ade80" }
                : { backgroundColor: "#2d0a0a", borderColor: "#7f1d1d", color: "#f87171" }
              ) : { backgroundColor: "transparent", borderColor: "#334155", color: "#64748b" }}
            >
              {v === "נכון"
                ? <><svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2.5 6.5L5.5 9.5L10.5 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>{v}</>
                : <><svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M3 3L10 10M10 3L3 10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>{v}</>
              }
            </button>
          ))}
        </div>

        {/* Incorrect: structured follow-up */}
        {correct === "לא נכון" && (
          <div className="flex flex-col gap-3 pt-1 border-t border-[#1e293b]">
            <p className="font-['Rubik',sans-serif] text-[12px] text-[#94a3b8]">
              איזו פעולה היה צריך לבצע?
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ALL_ACTION_TYPES.filter(at => at !== actionType).map(at => {
                const m = ACTION_META[at]
                const selected = shouldBe === at
                return (
                  <button
                    key={at}
                    type="button"
                    onClick={() => onShouldBeChange(at)}
                    className="h-[32px] rounded-[6px] px-3 text-[11px] font-['Rubik',sans-serif] font-medium transition-all border text-right"
                    style={selected
                      ? { backgroundColor: m.bg, borderColor: m.border, color: m.color }
                      : { backgroundColor: "transparent", borderColor: "#334155", color: "#64748b" }
                    }
                  >
                    {m.labelShort}
                  </button>
                )
              })}
            </div>

            {shouldBe && (
              <div className="flex flex-col gap-1.5">
                <label className="font-['Rubik',sans-serif] text-[12px] text-[#94a3b8]">
                  {ACTION_STRUCTURED_PROMPT[shouldBe as ActionType]}
                </label>
                <textarea
                  value={comment}
                  onChange={e => onCommentChange(e.target.value)}
                  placeholder="פרט כאן..."
                  dir="rtl"
                  rows={2}
                  className="w-full resize-none bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-2 font-['Rubik',sans-serif] text-[13px] text-[#e2e8f0] placeholder:text-[#475569] leading-[22px] focus:outline-none focus:border-[#0068f5] transition-colors"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function FeedbackForm({ item, reviewerName, initialState, editMode, onSubmit, onCancelEdit, onDelete }: FeedbackFormProps) {
  const [form, setForm] = useState<FeedbackFormState>(initialState ?? EMPTY)
  const [justSaved, setJustSaved] = useState(false)

  // Sync when switching to edit mode or item changes
  useEffect(() => {
    setForm(initialState ?? EMPTY)
    setJustSaved(false)
  }, [initialState, item.id])

  const set = <K extends keyof FeedbackFormState>(key: K, value: FeedbackFormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }))

  const mismatch = getFormMismatch(item)

  // For "generic"/"open-clarification": hide classification fields unless user says wrong + should've been "route"
  const showClassificationFields =
    (item.actionType !== "generic" && item.actionType !== "open-clarification") ||
    (form.actionCorrect === "לא נכון" && form.actionShouldBe === "route")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({ ...form, reviewerName })
    if (!editMode) {
      setForm(EMPTY)
      setJustSaved(true)
      setTimeout(() => setJustSaved(false), 2500)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" dir="rtl">
      {/* Edit mode banner */}
      {editMode && (
        <div className="flex items-center justify-between bg-[#1c3045] border border-[#0068f5] rounded-[8px] px-3 py-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancelEdit}
              className="font-['Rubik',sans-serif] text-[12px] text-[#64748b] hover:text-[#94a3b8] transition-colors"
            >
              ביטול
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                className="flex items-center gap-1 font-['Rubik',sans-serif] text-[12px] text-[#7f1d1d] hover:text-[#f87171] transition-colors"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                מחק
              </button>
            )}
          </div>
          <span className="font-['Rubik',sans-serif] text-[13px] text-[#60a5fa]">✏️ עריכת פידבק קיים</span>
        </div>
      )}

      {/* "Just saved" inline toast */}
      {justSaved && (
        <div className="flex items-center gap-2 bg-[#052e16] border border-[#166534] rounded-[8px] px-3 py-3">
          <svg className="size-4 shrink-0" fill="none" viewBox="0 0 24 24">
            <path d="M5 13l4 4L19 7" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="font-['Rubik',sans-serif] text-[13px] text-[#4ade80]">הפידבק נשמר בהצלחה</span>
        </div>
      )}

      {/* Reviewer badge */}
      <div className="flex items-center gap-2 bg-[#1e293b] rounded-[8px] px-3 py-2">
        <span className="font-['Rubik',sans-serif] text-[12px] text-[#64748b]">נותן פידבק:</span>
        <span className="font-['Rubik',sans-serif] text-[13px] font-medium" style={{ color: reviewerName ? "#e2e8f0" : "#475569" }}>
          {reviewerName || "לא נבחר"}
        </span>
      </div>

      <ActionEvalSection
        actionType={item.actionType}
        correct={form.actionCorrect}
        shouldBe={form.actionShouldBe}
        comment={form.actionComment}
        onCorrectChange={(v) => set("actionCorrect", v as FeedbackFormState["actionCorrect"])}
        onShouldBeChange={(v) => set("actionShouldBe", v as FeedbackFormState["actionShouldBe"])}
        onCommentChange={(v) => set("actionComment", v)}
      />

      {showClassificationFields && (
        <>
          <FeedbackSection
            title="האם הנושא שסווג נכון?"
            data={item.parsedAnswer?.mainTopic}
            commentPlaceholder="הערה על הנושא..."
            value={form.mainTopicCorrect}
            comment={form.mainTopicComment}
            onValueChange={(v) => set("mainTopicCorrect", v)}
            onCommentChange={(v) => set("mainTopicComment", v)}
          />

          {/* Topic selector — shown when main topic is marked incorrect */}
          {form.mainTopicCorrect === "לא נכון" && (
            <TopicSelector
              mainTopic={form.correctedMainTopic}
              subTopic={form.correctedSubTopic}
              onMainTopicChange={(v) => set("correctedMainTopic", v)}
              onSubTopicChange={(v) => set("correctedSubTopic", v)}
            />
          )}

          {/* Reasoning — after main topic classification */}
          {item.reasoning && (
            <TextPreviewBox
              title="reasoning — נימוק המודל"
              text={item.reasoning}
              commentValue={form.reasoningComment}
              commentPlaceholder="האם הנימוק הגיוני? מה חסר או שגוי?"
              onCommentChange={(v) => set("reasoningComment", v)}
            />
          )}

          {/* Topic description — after reasoning */}
          {item.topicDescription && (
            <TextPreviewBox
              title="תיאור הנושא המשני"
              text={item.topicDescription}
              commentValue={form.topicDescriptionComment}
              commentPlaceholder="האם התיאור מדויק ומקיף? מה ניתן לשפר?"
              onCommentChange={(v) => set("topicDescriptionComment", v)}
            />
          )}

          <FeedbackSection
            title="האם הנושאים הנוספים שהוצעו נכונים?"
            data={item.parsedAnswer?.additionalTopics?.join("\n")}
            commentPlaceholder="הערה על הנושאים הנוספים..."
            value={form.additionalTopicsCorrect}
            comment={form.additionalTopicsComment}
            onValueChange={(v) => set("additionalTopicsCorrect", v)}
            onCommentChange={(v) => set("additionalTopicsComment", v)}
          />
          <FeedbackSection
            title="האם דפי המידע שהוצעו נכונים?"
            data={item.parsedAnswer?.infoPages?.map((p) => p.title).join(" | ")}
            commentPlaceholder="הערה על דפי המידע..."
            value={form.infoPagesCorrect}
            comment={form.infoPagesComment}
            onValueChange={(v) => set("infoPagesCorrect", v)}
            onCommentChange={(v) => set("infoPagesComment", v)}
          />
          {/* Form codes comparison panel */}
          {mismatch.formMainCode && (
            <div
              className="rounded-[10px] border overflow-hidden"
              style={{
                borderColor: mismatch.hasMismatch ? "#92400e" : "#334155",
                backgroundColor: "#0f172a",
              }}
            >
              {/* Header */}
              <div
                className="flex items-center gap-2 px-4 py-2.5 border-b"
                style={{
                  borderColor: mismatch.hasMismatch ? "#78350f" : "#1e293b",
                  backgroundColor: mismatch.hasMismatch ? "#2d1a06" : "#1e293b",
                }}
              >
                {mismatch.hasMismatch && (
                  <svg width="12" height="12" viewBox="0 0 13 13" fill="none" className="shrink-0">
                    <path d="M6.5 1L12 11.5H1L6.5 1Z" stroke="#f59e0b" strokeWidth="1.2" strokeLinejoin="round"/>
                    <path d="M6.5 5V8" stroke="#f59e0b" strokeWidth="1.3" strokeLinecap="round"/>
                    <circle cx="6.5" cy="9.5" r="0.6" fill="#f59e0b"/>
                  </svg>
                )}
                <span
                  className="font-['Rubik',sans-serif] text-[10px] font-semibold uppercase tracking-wider"
                  style={{ color: mismatch.hasMismatch ? "#f59e0b" : "#64748b" }}
                >
                  השוואת קודי סיווג מול טופס פנייה
                </span>
                {mismatch.hasMismatch && (
                  <span className="mr-auto font-['Rubik',sans-serif] text-[10px] text-[#f59e0b]">
                    {mismatch.note}
                  </span>
                )}
              </div>

              {/* Comparison table */}
              <div className="px-4 py-3" dir="rtl">
                {/* Column headers */}
                <div className="grid grid-cols-[1fr_28px_1fr] gap-x-2 mb-2">
                  <span className="font-['Rubik',sans-serif] text-[10px] font-semibold text-[#475569] uppercase tracking-wide text-right">
                    נושא שסווג
                  </span>
                  <span />
                  <span className="font-['Rubik',sans-serif] text-[10px] font-semibold text-[#475569] uppercase tracking-wide text-right">
                    טופס הפנייה
                  </span>
                </div>

                {/* Main topic row */}
                <div className="grid grid-cols-[1fr_28px_1fr] gap-x-2 items-center mb-2">
                  {/* Classified main */}
                  <div className="flex flex-col gap-0.5 items-end">
                    {mismatch.classifiedMainCode ? (
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border self-end"
                        style={{
                          backgroundColor: mismatch.mainCodeMismatch ? "#2d0a0a" : "#0f1f38",
                          borderColor: mismatch.mainCodeMismatch ? "#7f1d1d" : "#1e3a5f",
                          color: mismatch.mainCodeMismatch ? "#f87171" : "#60a5fa",
                        }}>
                        {mismatch.classifiedMainCode}
                      </span>
                    ) : (
                      <span className="font-['Rubik',sans-serif] text-[10px] text-[#475569] italic">לא נמצא</span>
                    )}
                    <span className="font-['Rubik',sans-serif] text-[10px] text-[#64748b] text-right leading-tight max-w-[140px] truncate" title={mismatch.classifiedMain ?? ""}>
                      {mismatch.classifiedMain ?? "—"}
                    </span>
                  </div>

                  {/* Match/mismatch icon */}
                  <div className="flex items-center justify-center">
                    {mismatch.classifiedMainCode && mismatch.formMainCode ? (
                      mismatch.mainCodeMismatch ? (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M4 4L12 12M12 4L4 12" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8L6.5 11.5L13 5" stroke="#4ade80" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )
                    ) : (
                      <span className="text-[#334155] text-[12px]">—</span>
                    )}
                  </div>

                  {/* Form main */}
                  <div className="flex flex-col gap-0.5 items-end">
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border self-end"
                      style={{
                        backgroundColor: mismatch.mainCodeMismatch ? "#2d0a0a" : "#0f1f38",
                        borderColor: mismatch.mainCodeMismatch ? "#7f1d1d" : "#1e3a5f",
                        color: mismatch.mainCodeMismatch ? "#f87171" : "#60a5fa",
                      }}>
                      {mismatch.formMainCode}
                    </span>
                    <span className="font-['Rubik',sans-serif] text-[10px] text-[#64748b] text-right leading-tight max-w-[140px] truncate" title={mismatch.formMainName ?? ""}>
                      {mismatch.formMainName ?? "לא נמצא ב-KB"}
                    </span>
                  </div>
                </div>

                {/* Divider */}
                <div className="border-t border-[#1e293b] my-2" />

                {/* Sub topic row */}
                <div className="grid grid-cols-[1fr_28px_1fr] gap-x-2 items-center">
                  {/* Classified sub */}
                  <div className="flex flex-col gap-0.5 items-end">
                    {mismatch.classifiedSubCode ? (
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border self-end"
                        style={{
                          backgroundColor: mismatch.subCodeMismatch ? "#1a0f2d" : "#160f2d",
                          borderColor: mismatch.subCodeMismatch ? "#5b21b6" : "#2e1065",
                          color: mismatch.subCodeMismatch ? "#f87171" : "#a78bfa",
                        }}>
                        {mismatch.classifiedSubCode}
                      </span>
                    ) : (
                      <span className="font-['Rubik',sans-serif] text-[10px] text-[#475569] italic">לא נמצא</span>
                    )}
                    <span className="font-['Rubik',sans-serif] text-[10px] text-[#64748b] text-right leading-tight max-w-[140px] truncate" title={mismatch.classifiedSub ?? ""}>
                      {mismatch.classifiedSub ?? "—"}
                    </span>
                  </div>

                  {/* Match/mismatch icon */}
                  <div className="flex items-center justify-center">
                    {mismatch.classifiedSubCode && mismatch.formSubCode ? (
                      mismatch.subCodeMismatch ? (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M4 4L12 12M12 4L4 12" stroke="#f87171" strokeWidth="1.6" strokeLinecap="round"/>
                        </svg>
                      ) : (
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                          <path d="M3 8L6.5 11.5L13 5" stroke="#4ade80" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      )
                    ) : (
                      <span className="text-[#334155] text-[12px]">—</span>
                    )}
                  </div>

                  {/* Form sub */}
                  <div className="flex flex-col gap-0.5 items-end">
                    <span className="font-mono text-[11px] px-1.5 py-0.5 rounded border self-end"
                      style={{
                        backgroundColor: mismatch.subCodeMismatch ? "#1a0f2d" : "#160f2d",
                        borderColor: mismatch.subCodeMismatch ? "#5b21b6" : "#2e1065",
                        color: mismatch.subCodeMismatch ? "#f87171" : "#a78bfa",
                      }}>
                      {mismatch.formSubCode}
                    </span>
                    <span className="font-['Rubik',sans-serif] text-[10px] text-[#64748b] text-right leading-tight max-w-[140px] truncate" title={mismatch.formSubName ?? ""}>
                      {mismatch.formSubName ?? "לא נמצא ב-KB"}
                    </span>
                  </div>
                </div>

                {/* Row labels below */}
                <div className="grid grid-cols-[1fr_28px_1fr] gap-x-2 mt-1">
                  <span className="font-['Rubik',sans-serif] text-[9px] text-[#334155] text-right">נושא משני</span>
                  <span />
                  <span className="font-['Rubik',sans-serif] text-[9px] text-[#334155] text-right">נושא משני</span>
                </div>
              </div>
            </div>
          )}

          <FeedbackSection
            title="האם טופס הפנייה שהוצע נכון?"
            data={item.parsedAnswer?.contactFormUrl}
            commentPlaceholder="הערה על טופס הפנייה..."
            value={form.contactFormCorrect}
            comment={form.contactFormComment}
            onValueChange={(v) => set("contactFormCorrect", v)}
            onCommentChange={(v) => set("contactFormComment", v)}
          />
        </>
      )}

      {/* Reasoning for generic/open-clarification — always show if exists */}
      {!showClassificationFields && item.reasoning && (
        <TextPreviewBox
          title="reasoning — נימוק המודל"
          text={item.reasoning}
          commentValue={form.reasoningComment}
          commentPlaceholder="האם הנימוק הגיוני? מה חסר או שגוי?"
          onCommentChange={(v) => set("reasoningComment", v)}
        />
      )}

      {/* Clarification text — only for generic / open-clarification */}
      {!showClassificationFields && (
        <div className="flex flex-col gap-2 pb-4 border-b border-[#1e293b]">
          <label className="font-['Rubik',sans-serif] text-[13px] text-[#94a3b8] font-medium">
            מה יהיה נוסח ההבהרה שתרצו לבחון?
          </label>
          <textarea
            value={form.clarificationText}
            onChange={(e) => set("clarificationText", e.target.value)}
            placeholder="הכניסו את שאלת ההמשך שתרצו לבחון..."
            dir="rtl"
            rows={3}
            className="w-full resize-none bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-2 font-['Rubik',sans-serif] text-[12px] text-[#e2e8f0] placeholder:text-[#475569] leading-[20px] focus:outline-none focus:border-[#0068f5] transition-colors"
          />
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label className="font-['Rubik',sans-serif] text-[13px] text-[#94a3b8] font-medium">הערות כלליות</label>
        <textarea
          value={form.generalComments}
          onChange={(e) => set("generalComments", e.target.value)}
          placeholder="הערות כלליות על התשובה..."
          dir="rtl"
          rows={3}
          className="w-full resize-none bg-[#1e293b] border border-[#334155] rounded-[8px] px-3 py-3 font-['Rubik',sans-serif] text-[13px] text-[#e2e8f0] placeholder:text-[#475569] leading-[22px] focus:outline-none focus:border-[#0068f5] transition-colors"
        />
      </div>

      <button
        type="submit"
        className="h-[46px] w-full rounded-[8px] flex items-center justify-center gap-2 font-['Rubik',sans-serif] font-medium text-[14px] text-white transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
        style={{ backgroundColor: editMode ? "#0057cc" : "#0068f5" }}
        onMouseEnter={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = "#0057cc")}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = editMode ? "#0057cc" : "#0068f5")}
        onMouseDown={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = "#0045a3")}
        onMouseUp={(e) => !e.currentTarget.disabled && (e.currentTarget.style.backgroundColor = "#0057cc")}
      >
        {editMode ? (
          <>
            <svg className="size-4" fill="none" viewBox="0 0 24 24">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            עדכן פידבק
          </>
        ) : (
          <>
            <svg className="size-4" fill="none" viewBox="0 0 24 24">
              <path d="M19 21H5a2 2 0 01-2-2V5a2 2 0 012-2h11l5 5v11a2 2 0 01-2 2z" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M17 21v-8H7v8M7 3v5h8" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            שמור פידבק
          </>
        )}
      </button>
    </form>
  )
}

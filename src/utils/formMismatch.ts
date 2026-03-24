import { TOPICS_DATA } from "../data/topicsData"
import type { EvaluationItem } from "../types/feedback"

export interface FormMismatchInfo {
  // Codes & names from the contact form URL (subjectLock / subSubjectLock)
  formMainCode: string | null
  formSubCode: string | null
  formMainName: string | null   // name in TOPICS_DATA matching formMainCode
  formSubName: string | null    // name in TOPICS_DATA matching formSubCode

  // Codes & names from the classified topic (displayed in rawAnswer)
  classifiedMain: string | null   // topic name shown in rawAnswer
  classifiedSub: string | null
  classifiedMainCode: string | null  // code found in TOPICS_DATA for classifiedMain
  classifiedSubCode: string | null   // code found in TOPICS_DATA for classifiedSub

  // Mismatch flags
  mainCodeMismatch: boolean
  subCodeMismatch: boolean
  hasMismatch: boolean
  note: string
}

export function getFormMismatch(item: EvaluationItem): FormMismatchInfo {
  const empty: FormMismatchInfo = {
    formMainCode: null,
    formSubCode: null,
    formMainName: null,
    formSubName: null,
    classifiedMain: null,
    classifiedSub: null,
    classifiedMainCode: null,
    classifiedSubCode: null,
    mainCodeMismatch: false,
    subCodeMismatch: false,
    hasMismatch: false,
    note: "",
  }

  if (item.actionType !== "route") return empty

  // ── 1. Codes from contact form URL ─────────────────────────────────────────
  const contactUrl = item.parsedAnswer?.contactFormUrl ?? ""
  const urlMatch = contactUrl.match(/subjectLock=(\d+)&subSubjectLock=(\d+)/)
  if (!urlMatch) return empty

  const formMainCode = urlMatch[1]
  const formSubCode = urlMatch[2]

  const formMainEntry = TOPICS_DATA.find((t) => t.code === formMainCode) ?? null
  const formSubEntry = formMainEntry
    ? formMainEntry.subtopics.find((s) => s.code === formSubCode) ?? null
    : null

  const formMainName = formMainEntry?.name ?? null
  const formSubName = formSubEntry?.name ?? null

  // ── 2. Classified topic names from rawAnswer display line ──────────────────
  const topicLine = item.parsedAnswer?.mainTopic ?? ""
  const parts = topicLine.split(" | ").map((s) => s.trim())
  const classifiedMain = parts[0] || null
  const classifiedSub = parts[1] || null

  // Look up codes for the classified topic names
  const classifiedMainEntry = classifiedMain
    ? TOPICS_DATA.find((t) => t.name === classifiedMain) ?? null
    : null
  const classifiedSubEntry = classifiedMainEntry && classifiedSub
    ? classifiedMainEntry.subtopics.find((s) => s.name === classifiedSub) ?? null
    : null

  const classifiedMainCode = classifiedMainEntry?.code ?? null
  const classifiedSubCode = classifiedSubEntry?.code ?? null

  // ── 3. Mismatch: compare form codes vs classified codes ────────────────────
  // Only flag when we could resolve both sides
  const mainCodeMismatch = !!(
    formMainCode && classifiedMainCode && formMainCode !== classifiedMainCode
  )
  const subCodeMismatch = !!(
    formSubCode && classifiedSubCode && formSubCode !== classifiedSubCode
  )
  const hasMismatch = mainCodeMismatch || subCodeMismatch

  return {
    formMainCode,
    formSubCode,
    formMainName,
    formSubName,
    classifiedMain,
    classifiedSub,
    classifiedMainCode,
    classifiedSubCode,
    mainCodeMismatch,
    subCodeMismatch,
    hasMismatch,
    note: hasMismatch ? "נראה שהטופס לא תואם את הסיווג" : "",
  }
}

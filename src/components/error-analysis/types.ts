// ─────────────────────────────────────────────────────────────────────────────
// Error Analysis — shared types
//
// FUTURE: `failureCategory` will be auto-suggested by a Claude skill.
// When the skill is ready, call it from `useClaudeSkillSuggestion` (stub below)
// and feed the result into the row via `onRowChange`.
// ─────────────────────────────────────────────────────────────────────────────

export interface TraceRow {
  id: string
  timestamp: string          // ISO string — displayed as formatted date/time
  input: string
  output: string
  annotation: string
  failureCategory: string    // FUTURE: Claude-skill-assisted
}

// Failure category options — extend as taxonomy grows
export const FAILURE_CATEGORIES = [
  "Wrong Classification",
  "Wrong Form Link",
  "Missing Information",
  "Incorrect Clarification",
  "Hallucination",
  "Irrelevant Response",
  "Other",
] as const

export type FailureCategory = (typeof FAILURE_CATEGORIES)[number] | ""

// ─────────────────────────────────────────────────────────────────────────────
// FUTURE HOOK STUB — plug Claude skill here when ready
//
// import { suggestFailureCategory } from "../../skills/claudeSkill"
//
// export async function useClaudeSkillSuggestion(row: TraceRow): Promise<string> {
//   return suggestFailureCategory({ input: row.input, output: row.output, annotation: row.annotation })
// }
// ─────────────────────────────────────────────────────────────────────────────

// ── Action types ──────────────────────────────────────────────────────────────
export type ActionType = "route" | "clarification-options" | "open-clarification" | "generic"

export const ACTION_META: Record<ActionType, {
  label: string; labelShort: string; color: string; bg: string; border: string; description: string
}> = {
  route: {
    label: "Classification — ניתוב מוצלח",
    labelShort: "Classification",
    color: "#065f46",
    bg: "#d1fae5",
    border: "#6ee7b7",
    description: "הנושא זוהה בצורה ברורה — הצ׳אט מציג מידע רלוונטי, מפנה לטופס המתאים ומציע נושאים נוספים שעשויים להיות קשורים לפנייה.",
  },
  "clarification-options": {
    label: "Clarification - Options — כמה כיוונים",
    labelShort: "Clarification - Options",
    color: "#92400e",
    bg: "#fef3c7",
    border: "#fcd34d",
    description: "יש כמה כיוונים אפשריים — הצ׳אט מציג למשתמש מספר אפשרויות לבחירה כדי לדייק את הניתוב ולהוביל אותו לנושא הנכון.",
  },
  "open-clarification": {
    label: "Open Clarification — חסר מידע",
    labelShort: "Open Clarification",
    color: "#1e40af",
    bg: "#dbeafe",
    border: "#93c5fd",
    description: "אין מספיק מידע — הצ׳אט מבקש מהמשתמש לפרט יותר על מנת לאפשר ניתוב מדויק.",
  },
  generic: {
    label: "Generic Answer — תגובה גנרית",
    labelShort: "Generic Answer",
    color: "#6b21a8",
    bg: "#f3e8ff",
    border: "#d8b4fe",
    description: "לא ניתן להבין את הפנייה או שאינה רלוונטית — הצ׳אט מבקש לנסח מחדש את הבקשה.",
  },
}

export const ACTION_STRUCTURED_PROMPT: Record<ActionType, string> = {
  route: "לאיזה נושא היה צריך לנתב? (נושא + תת-נושא)",
  "clarification-options": "אילו אפשרויות היה צריך להציג למשתמש?",
  "open-clarification": "איזה מידע חסר לצורך ניתוב מדויק?",
  generic: "מדוע הפנייה אינה ניתנת לסיווג?",
}

export interface InfoPage {
  title: string;
  url: string;
}

export interface ParsedAnswer {
  mainTopic?: string;
  infoPages?: InfoPage[];
  additionalTopics?: string[];
  contactFormUrl?: string;
}

export interface EvaluationItem {
  id: string;
  question: string;
  rawAnswer: string;
  actionType: ActionType;
  parsedAnswer?: ParsedAnswer;
  reasoning?: string;
  topicDescription?: string;
}

export type CorrectnessValue = "נכון" | "לא נכון";

export interface FeedbackRecord {
  evaluationItemId: string;
  reviewerName?: string;
  actionCorrect?: CorrectnessValue;
  actionShouldBe?: ActionType;
  actionComment?: string;
  mainTopicCorrect?: CorrectnessValue;
  mainTopicComment?: string;
  correctedMainTopic?: string;
  correctedSubTopic?: string;
  additionalTopicsCorrect?: CorrectnessValue;
  additionalTopicsComment?: string;
  infoPagesCorrect?: CorrectnessValue;
  infoPagesComment?: string;
  contactFormCorrect?: CorrectnessValue;
  contactFormComment?: string;
  reasoningComment?: string;
  topicDescriptionComment?: string;
  clarificationText?: string;
  generalComments?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FeedbackFormState {
  reviewerName: string;
  actionCorrect: CorrectnessValue | "";
  actionShouldBe: ActionType | "";
  actionComment: string;
  mainTopicCorrect: CorrectnessValue | "";
  mainTopicComment: string;
  correctedMainTopic: string;
  correctedSubTopic: string;
  additionalTopicsCorrect: CorrectnessValue | "";
  additionalTopicsComment: string;
  infoPagesCorrect: CorrectnessValue | "";
  infoPagesComment: string;
  contactFormCorrect: CorrectnessValue | "";
  contactFormComment: string;
  reasoningComment: string;
  topicDescriptionComment: string;
  clarificationText: string;
  generalComments: string;
}

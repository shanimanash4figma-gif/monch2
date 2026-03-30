import type { TraceRow } from "./types"

// Sample rows — replace with real data source (API / file upload) when ready
export const SAMPLE_ROWS: TraceRow[] = [
  {
    id: "1",
    timestamp: "2026-03-24T09:12:34Z",
    input: "אני רוצה לבדוק אם אני זכאי לסיוע בשכר דירה",
    output: "נראה שפנייתך בנושא: דיור ציבורי | בקשת זכאות",
    annotation: "הפנייה סווגה לנושא הלא נכון — צריך להיות סיוע בשכר דירה",
    failureCategory: "Wrong Classification",
  },
  {
    id: "2",
    timestamp: "2026-03-24T10:05:11Z",
    input: "יש לי תקלה בדירה שאני שוכר מהממשלה",
    output: "נראה שפנייתך בנושא: דיור ציבורי | ליקויים בדירה",
    annotation: "תשובה נכונה",
    failureCategory: "",
  },
  {
    id: "3",
    timestamp: "2026-03-24T11:22:58Z",
    input: "עזרה",
    output: "לא הצלחנו לזהות את הנושא. אנא פרט את פנייתך.",
    annotation: "טיפול תקין בשאילתה קצרה מדי",
    failureCategory: "",
  },
]

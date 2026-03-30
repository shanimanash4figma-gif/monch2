import {
  collection,
  addDoc,
  updateDoc,
  getDocs,
  doc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore"
import { db } from "./firebase"

const COLLECTION = "feedbacks"

export type FirebaseRecord = Record<string, unknown>

/** שמירת רשומה חדשה */
export async function saveFeedback(record: FirebaseRecord): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), {
    ...record,
    _savedAt: serverTimestamp(),
  })
  return docRef.id
}

/** עדכון רשומה קיימת */
export async function updateFeedback(
  firestoreId: string,
  record: FirebaseRecord
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, firestoreId), {
    ...record,
    _updatedAt: serverTimestamp(),
  })
}

/** טעינת כל הרשומות — ממוינות לפי זמן יצירה */
export async function loadAllFeedbacks(): Promise<FirebaseRecord[]> {
  const q = query(collection(db, COLLECTION), orderBy("_savedAt", "desc"))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => {
    const data = d.data()
    // המרת Timestamp לstring לצורך סריאליזציה
    Object.keys(data).forEach((k) => {
      if (data[k] instanceof Timestamp) {
        data[k] = (data[k] as Timestamp).toDate().toISOString()
      }
    })
    return { ...data, _firestoreId: d.id }
  })
}

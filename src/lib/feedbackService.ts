// Firebase removed — storage is handled by EC2 server (/api/feedback)
// These are no-op stubs kept for import compatibility

export type FirebaseRecord = Record<string, unknown>

export async function saveFeedback(_record: FirebaseRecord): Promise<string> {
  return ""
}

export async function updateFeedback(
  _firestoreId: string,
  _record: FirebaseRecord
): Promise<void> {}

export async function loadAllFeedbacks(): Promise<FirebaseRecord[]> {
  return []
}

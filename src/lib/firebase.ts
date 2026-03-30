import { initializeApp } from "firebase/app"
import { getFirestore } from "firebase/firestore"

// הדביקי כאן את ה-firebaseConfig שקיבלת מ-Firebase Console
const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)

import { initializeApp, getApps, type FirebaseApp } from "firebase/app"
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth"
import { getFirestore, type Firestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

console.log("[v0] Firebase Environment Variables Debug:")
console.log("API_KEY:", process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? "✓ Set" : "✗ Missing")
console.log("AUTH_DOMAIN:", process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? "✓ Set" : "✗ Missing")
console.log("PROJECT_ID:", process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? "✓ Set" : "✗ Missing")
console.log("STORAGE_BUCKET:", process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ? "✓ Set" : "✗ Missing")
console.log("MESSAGING_SENDER_ID:", process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ? "✓ Set" : "✗ Missing")
console.log("APP_ID:", process.env.NEXT_PUBLIC_FIREBASE_APP_ID ? "✓ Set" : "✗ Missing")

const isConfigValid = Object.values(firebaseConfig).every(
  (value) => value && value !== "undefined" && value.trim() !== "",
)

console.log("[v0] Firebase config validation:", isConfigValid ? "✓ Valid" : "✗ Invalid")
if (!isConfigValid) {
  Object.entries(firebaseConfig).forEach(([key, value]) => {
    if (!value || value === "undefined" || value.trim() === "") {
      console.log(`[v0] Invalid config for ${key}:`, value)
    }
  })
}

let app: FirebaseApp | null = null
let auth: Auth | null = null
let googleProvider: GoogleAuthProvider | null = null
let db: Firestore | null = null

if (isConfigValid) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
    auth = getAuth(app)
    db = getFirestore(app)

    googleProvider = new GoogleAuthProvider()
    googleProvider.addScope("email")
    googleProvider.addScope("profile")
    googleProvider.setCustomParameters({
      prompt: "select_account",
    })

    console.log("[v0] Firebase initialized successfully")
  } catch (error) {
    console.error("Error initializing Firebase:", error)
    auth = null
    googleProvider = null
    db = null
  }
} else {
  console.warn("Firebase configuration is incomplete. Please add the following environment variables:")
  console.warn("- NEXT_PUBLIC_FIREBASE_API_KEY")
  console.warn("- NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN")
  console.warn("- NEXT_PUBLIC_FIREBASE_PROJECT_ID")
  console.warn("- NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET")
  console.warn("- NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID")
  console.warn("- NEXT_PUBLIC_FIREBASE_APP_ID")
}

export const isFirebaseConfigured = isConfigValid && auth !== null

export { auth, googleProvider, db }
export default app

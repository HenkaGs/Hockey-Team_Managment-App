import { initializeApp, getApps, getApp } from "firebase/app";
import { firebaseConfig } from "./firebaseConfig";
// Platform detection
import { Platform } from "react-native";
import { getAuth, initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getFirestore, doc, getDoc } from 'firebase/firestore';

// Initialize Firebase only once
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Cross-platform Auth initialization
let auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
}

export { app, auth };

export async function getCurrentUserRole(): Promise<string | null> {
  try {
    const authInstance = getAuth(app);
    const user = authInstance.currentUser;
    if (!user) return null;
    const db = getFirestore(app);
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return data.role || null;
    }
    return null;
  } catch {
    return null;
  }
}
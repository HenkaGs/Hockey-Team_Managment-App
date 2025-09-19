// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
export const firebaseConfig = {
  apiKey: "AIzaSyAoG9NmAYtS3jdbdtMjDNuE0bgM5NCXVwg",
  authDomain: "map-react-b6b26.firebaseapp.com",
  projectId: "map-react-b6b26",
  storageBucket: "map-react-b6b26.firebasestorage.app",
  messagingSenderId: "428154778281",
  appId: "1:428154778281:web:68fa2ac458ef2a0688afb8",
  measurementId: "G-Q7YNQJRWXT"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
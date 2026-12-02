import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: "commune-4d81b.firebaseapp.com",
  projectId: "commune-4d81b",
  storageBucket: "commune-4d81b.firebasestorage.app",
  messagingSenderId: "667170922806",
  appId: "1:667170922806:web:5b6674ecb9982a5493d397",
  measurementId: "G-ZQTK6PPY75"
};


const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

export const auth = getAuth();
export const db = getFirestore();
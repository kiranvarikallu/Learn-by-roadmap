import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDwCm20FSeMbclS9CptwJYAyuhcU-cZuIg",
  authDomain: "careerroad-2006.firebaseapp.com",
  projectId: "careerroad-2006",
  storageBucket: "careerroad-2006.firebasestorage.app",
  messagingSenderId: "315837147116",
  appId: "1:315837147116:web:5dbb5ae9bdf13d10fd42c9",
};

// Only initialize once on the client
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

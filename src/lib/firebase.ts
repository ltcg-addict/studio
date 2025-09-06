import { initializeApp, getApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  projectId: "ni-hao-practice",
  appId: "1:330083356686:web:83d94bc6f7707befecec5f",
  storageBucket: "ni-hao-practice.firebasestorage.app",
  apiKey: "AIzaSyBPP6EOV9GP-ZFaFXZjl-wsX_sHqHPQnac",
  authDomain: "ni-hao-practice.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "330083356686",
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };

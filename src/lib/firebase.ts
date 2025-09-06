
import {initializeApp, getApp, getApps, FirebaseOptions} from 'firebase/app';
import {getFirestore, Firestore} from 'firebase/firestore';
import admin from 'firebase-admin';
import {getFirestore as getAdminFirestore, Firestore as AdminFirestore} from 'firebase-admin/firestore';

const firebaseConfig: FirebaseOptions = {
  projectId: 'ni-hao-practice',
  appId: '1:330083356686:web:83d94bc6f7707befecec5f',
  storageBucket: 'ni-hao-practice.firebasestorage.app',
  apiKey: 'AlzaSyBPP6EOV9GP-ZFaFXZjl-wsX_sHqHPQnac',
  authDomain: 'ni-hao-practice.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '330083356686',
};

// Client-side Firestore instance
let db: Firestore;

// Server-side admin Firestore instance
let adminDb: AdminFirestore;

if (typeof window === 'undefined') {
  // Server-side
  if (admin.apps.length === 0) {
    // This environment variable is automatically set by App Hosting.
    const credential = admin.credential.applicationDefault();
    admin.initializeApp({
      credential,
      projectId: firebaseConfig.projectId,
    });
  }
  adminDb = getAdminFirestore();
} else {
  // Client-side
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
  db = getFirestore(app);
}

// Exporting both for clarity, although they will be undefined depending on the environment.
export { db, adminDb };

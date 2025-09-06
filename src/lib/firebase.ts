import {initializeApp, getApp, getApps, FirebaseOptions} from 'firebase/app';
import {getFirestore, Firestore} from 'firebase/firestore';
import admin from 'firebase-admin';
import {getFirestore as getAdminFirestore, Firestore as AdminFirestore} from 'firebase-admin/firestore';

const firebaseConfig: FirebaseOptions = {
  projectId: 'ni-hao-practice',
  appId: '1:330083356686:web:83d94bc6f7707befecec5f',
  storageBucket: 'ni-hao-practice.firebasestorage.app',
  apiKey: 'AIzaSyBPP6EOV9GP-ZFaFXZjl-wsX_sHqHPQnac',
  authDomain: 'ni-hao-practice.firebaseapp.com',
  measurementId: '',
  messagingSenderId: '330083356686',
};

function getAdminApp() {
  if (admin.apps.length > 0) {
    return admin.apps[0]!;
  }
  
  // This environment variable is automatically set by App Hosting.
  const credential = admin.credential.applicationDefault();
  
  return admin.initializeApp({
    credential,
    projectId: firebaseConfig.projectId,
  });
}


let db: Firestore | AdminFirestore;

// Check if we are on the server or the client
if (typeof window === 'undefined') {
  // Server-side rendering
  getAdminApp();
  db = getAdminFirestore();
} else {
  // Client-side rendering
  const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
  db = getFirestore(app);
}

export {db};

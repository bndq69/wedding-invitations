import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, inMemoryPersistence, setPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId
);

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

/**
 * Secondary Firebase Auth instance using in-memory persistence so an Admin
 * can provision or rotate a couple's dashboard credentials without disrupting
 * their own Admin session.
 */
export async function getProvisionerAuth() {
  const existing = getApps().find((a) => a.name === 'coupleProvisioner');
  const provisionerApp = existing ?? initializeApp(firebaseConfig, 'coupleProvisioner');
  const provisionerAuth = getAuth(provisionerApp);
  await setPersistence(provisionerAuth, inMemoryPersistence);
  return provisionerAuth;
}

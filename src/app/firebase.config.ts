// Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web).
// Keys live in firebase.keys.ts (gitignored; generated in CI from the FIREBASE_KEYS_TS secret). Security comes from firestore.rules.
import { firebaseKeys } from './firebase.keys';
export const firebaseConfig = firebaseKeys;

// Only this account is treated as the owner in the UI (firestore.rules enforces it on the server).
export const OWNER_EMAILS = ['stepph09@gmail.com', 'sstephenaurelius@gmail.com'];

export const firebaseConfigured = !!firebaseConfig.apiKey && !!firebaseConfig.projectId;

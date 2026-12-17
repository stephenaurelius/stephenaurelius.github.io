// Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web).
// These values are public identifiers, not secrets. Security comes from firestore.rules.
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

// Only this account is treated as the owner in the UI (firestore.rules enforces it on the server).
export const OWNER_EMAIL = 'stepph09@gmail.com';

export const firebaseConfigured = !!firebaseConfig.apiKey && !!firebaseConfig.projectId;

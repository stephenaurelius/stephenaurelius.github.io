// Paste your Firebase web app config here (Firebase console > Project settings > Your apps > Web).
// These values are public identifiers, not secrets. Security comes from firestore.rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyC1qSCobpccaPgUP7RGyDoXCJ4hc7bgZnc',
  authDomain: 'my-portfolio-3e89e.firebaseapp.com',
  projectId: 'my-portfolio-3e89e',
  storageBucket: 'my-portfolio-3e89e.firebasestorage.app',
  messagingSenderId: '291584812561',
  appId: '1:291584812561:web:094ce09152ca1d8fed73b0',
};

// Only this account is treated as the owner in the UI (firestore.rules enforces it on the server).
export const OWNER_EMAILS = ['stepph09@gmail.com', 'sstephenaurelius@gmail.com'];

export const firebaseConfigured = !!firebaseConfig.apiKey && !!firebaseConfig.projectId;

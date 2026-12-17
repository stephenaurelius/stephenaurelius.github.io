import { Injectable, computed, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { doc, getFirestore, onSnapshot, setDoc } from 'firebase/firestore';
import {
  GoogleAuthProvider, User, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth';
import { OWNER_EMAIL, firebaseConfig, firebaseConfigured } from './firebase.config';
import { DEFAULT_DATA } from './default-data';
import { Portfolio } from './models';

const app = firebaseConfigured ? initializeApp(firebaseConfig) : null;
const db = app ? getFirestore(app) : null;
const auth = app ? getAuth(app) : null;
const REF = ['portfolio', 'main'] as const;

/** Merge stored data over defaults so missing fields never break the page. */
function withDefaults(d: Partial<Portfolio>): Portfolio {
  return {
    ...structuredClone(DEFAULT_DATA),
    ...d,
    profile: { ...DEFAULT_DATA.profile, ...(d.profile ?? {}) },
    education: { ...DEFAULT_DATA.education, ...(d.education ?? {}) },
  };
}

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  readonly configured = firebaseConfigured;
  readonly data = signal<Portfolio>(structuredClone(DEFAULT_DATA));
  readonly loaded = signal(!firebaseConfigured);
  readonly user = signal<User | null>(null);
  readonly authReady = signal(!firebaseConfigured);
  readonly isOwner = computed(() => {
    const u = this.user();
    return !!u && u.email?.toLowerCase() === OWNER_EMAIL.toLowerCase() && u.emailVerified;
  });

  constructor() {
    if (!db || !auth) return;
    onSnapshot(
      doc(db, ...REF),
      (snap) => {
        if (snap.exists()) this.data.set(withDefaults(snap.data() as Partial<Portfolio>));
        this.loaded.set(true);
      },
      () => this.loaded.set(true),
    );
    onAuthStateChanged(auth, (u) => {
      this.user.set(u);
      this.authReady.set(true);
    });
  }

  login(email: string, password: string) {
    return signInWithEmailAndPassword(auth!, email, password);
  }
  loginGoogle() {
    return signInWithPopup(auth!, new GoogleAuthProvider());
  }
  logout() {
    return signOut(auth!);
  }
  save(p: Portfolio) {
    return setDoc(doc(db!, ...REF), p);
  }
}

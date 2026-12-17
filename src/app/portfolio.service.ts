import { Injectable, computed, effect, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  addDoc, collection, deleteDoc, doc, getFirestore, onSnapshot, orderBy, query, serverTimestamp, writeBatch,
} from 'firebase/firestore';
import {
  GoogleAuthProvider, User, getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut,
} from 'firebase/auth';
import { OWNER_EMAILS, firebaseConfig, firebaseConfigured } from './firebase.config';
import { DEFAULT_DATA } from './default-data';
import { Message, Portfolio, Project } from './models';

const app = firebaseConfigured ? initializeApp(firebaseConfig) : null;
const db = app ? getFirestore(app) : null;
const auth = app ? getAuth(app) : null;

type Main = Omit<Portfolio, 'projects'>;

export function newId() {
  return crypto.randomUUID().replace(/-/g, '').slice(0, 20);
}

function mainWithDefaults(d: Partial<Main>): Main {
  const base = structuredClone(DEFAULT_DATA);
  return {
    profile: { ...base.profile, ...(d.profile ?? {}) },
    stats: d.stats ?? base.stats,
    skills: d.skills ?? base.skills,
    experience: d.experience ?? base.experience,
    education: { ...base.education, ...(d.education ?? {}) },
  };
}

function toProject(p: any, id: string): Project {
  const images: string[] = Array.isArray(p.images) ? p.images : p.image ? [p.image] : [];
  return {
    id, title: p.title ?? '', role: p.role ?? '', description: p.description ?? '', details: p.details ?? '',
    tags: p.tags ?? [], category: p.category ?? '', images, link: p.link ?? '',
  };
}

@Injectable({ providedIn: 'root' })
export class PortfolioService {
  readonly configured = firebaseConfigured;
  private readonly main = signal<Main>(mainWithDefaults({}));
  private readonly projects = signal<Project[] | null>(null);
  /** What the public site shows: database content once it exists, otherwise the built-in defaults. */
  readonly data = computed<Portfolio>(() => ({
    ...this.main(),
    projects: this.projects() ?? DEFAULT_DATA.projects.map((p, i) => toProject(p, 'default' + i)),
  }));
  readonly loaded = signal(!firebaseConfigured);
  readonly user = signal<User | null>(null);
  readonly authReady = signal(!firebaseConfigured);
  readonly messages = signal<Message[]>([]);
  readonly isOwner = computed(() => {
    const u = this.user();
    return !!u && OWNER_EMAILS.includes((u.email ?? '').toLowerCase());
  });

  constructor() {
    if (!db || !auth) return;
    let mainReady = false, projReady = false;
    const done = () => { if (mainReady && projReady) this.loaded.set(true); };
    onSnapshot(doc(db, 'portfolio', 'main'), (snap) => {
      if (snap.exists()) this.main.set(mainWithDefaults(snap.data() as Partial<Main>));
      mainReady = true; done();
    }, () => { mainReady = true; done(); });
    onSnapshot(collection(db, 'projects'), (snap) => {
      if (!snap.empty) {
        const list = snap.docs
          .map((d) => ({ order: (d.data() as any).order ?? 0, p: toProject(d.data(), d.id) }))
          .sort((a, b) => a.order - b.order)
          .map((x) => x.p);
        this.projects.set(list);
      } else this.projects.set(null);
      projReady = true; done();
    }, () => { projReady = true; done(); });
    onAuthStateChanged(auth, (u) => {
      this.user.set(u);
      this.authReady.set(true);
    });

    let unsub: (() => void) | undefined;
    effect(() => {
      unsub?.(); unsub = undefined;
      if (!this.isOwner()) { this.messages.set([]); return; }
      unsub = onSnapshot(query(collection(db!, 'messages'), orderBy('createdAt', 'desc')), (snap) => {
        this.messages.set(snap.docs.map((d) => {
          const x = d.data() as any;
          return { id: d.id, name: x.name, email: x.email, message: x.message, createdAt: x.createdAt?.toMillis?.() ?? Date.now() };
        }));
      });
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

  /** Saves the profile data and every project (projects live in their own documents). Removed projects are deleted. */
  async save(p: Portfolio) {
    const { projects, ...main } = p;
    const batch = writeBatch(db!);
    batch.set(doc(db!, 'portfolio', 'main'), main);
    const keep = new Set(projects.map((x) => x.id));
    this.projects()?.forEach((old) => { if (!keep.has(old.id)) batch.delete(doc(db!, 'projects', old.id)); });
    projects.forEach((x, i) => {
      const { id, ...rest } = x;
      batch.set(doc(db!, 'projects', id), { ...rest, order: i });
    });
    await batch.commit();
  }

  sendMessage(name: string, email: string, message: string) {
    return addDoc(collection(db!, 'messages'), { name, email, message, createdAt: serverTimestamp() });
  }
  deleteMessage(id: string) {
    return deleteDoc(doc(db!, 'messages', id));
  }

  /** Copy of the current content for the editor, with real ids for projects that only exist as defaults. */
  editable(): Portfolio {
    const d = structuredClone(this.data());
    d.projects = d.projects.map((x) => ({ ...x, id: x.id.startsWith('default') ? newId() : x.id }));
    return d;
  }
}

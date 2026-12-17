import { Component, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PortfolioService, newId } from './portfolio.service';
import { Portfolio, Project } from './models';
import { GITHUB_PROJECTS } from './default-data';

type Tab = 'profile' | 'stats' | 'skills' | 'experience' | 'projects' | 'emails';

@Component({
  selector: 'app-admin',
  imports: [FormsModule, RouterLink, DatePipe],
  template: `
    <div class="admin">
      <div class="admin-top">
        <a routerLink="/" class="logo">← Site</a>
        <h3>Backoffice</h3>
        @if (svc.isOwner()) { <button class="btn small" (click)="svc.logout()">Log out</button> } @else { <span></span> }
      </div>

      @if (svc.idleWarning() !== null) {
        <div class="panel" style="border-color:#f59e0b"><p>Inactive — signing out in {{ svc.idleWarning() }}s. Unsaved changes will be lost.</p><button class="btn primary" (click)="svc.stayIn()">Stay signed in</button></div>
      }

      @if (!svc.configured) {
        <div class="panel">
          <h4>Firebase is not connected yet</h4>
          <p>Paste your Firebase web config into <code>src/app/firebase.config.ts</code>, then redeploy. Steps are in <code>README.md</code>. Until then the site shows the built-in default data.</p>
        </div>
      } @else if (!svc.authReady()) {
        <div class="panel"><p>Loading…</p></div>
      } @else if (!svc.user()) {
        <form class="panel login" (ngSubmit)="login()">
          <h4>Sign in</h4>
          <label>Email<input name="email" type="email" [(ngModel)]="email" required autocomplete="username" /></label>
          <label>Password<input name="pw" type="password" [(ngModel)]="password" required autocomplete="current-password" /></label>
          <button class="btn primary" type="submit">Sign in</button>
          <button class="btn" type="button" (click)="google()">Continue with Google</button>
          @if (error()) { <p class="err">{{ error() }}</p> }
        </form>
      } @else if (!svc.isOwner()) {
        <div class="panel">
          <h4>Not authorized</h4>
          <p>Signed in as {{ svc.user()?.email }}. Only the site owner can edit.</p>
          <button class="btn" (click)="svc.logout()">Log out</button>
        </div>
      } @else if (draft) {
        <div class="tabs">
          @for (t of tabs; track t) { <button [class.on]="tab() === t" (click)="tab.set(t)">{{ t }}</button> }
        </div>

        @switch (tab()) {
          @case ('profile') {
            <div class="panel form">
              <label>Name<input [(ngModel)]="draft.profile.name" name="n" /></label>
              <label>Roles (comma separated, shown in typing animation)
                <input [ngModel]="draft.profile.roles.join(',')" (ngModelChange)="draft.profile.roles = $event.split(',')" name="r" /></label>
              <label>Summary<textarea rows="4" [(ngModel)]="draft.profile.summary" name="s"></textarea></label>
              <div class="two">
                <label>Email<input [(ngModel)]="draft.profile.email" name="e" /></label>
                <label>Phone<input [(ngModel)]="draft.profile.phone" name="ph" /></label>
              </div>
              <label>Location<input [(ngModel)]="draft.profile.location" name="l" /></label>
              <label>LinkedIn URL<input [(ngModel)]="draft.profile.linkedin" name="li" /></label>
              <label>GitHub URL<input [(ngModel)]="draft.profile.github" name="gh" /></label>
              <label>Upwork URL<input [(ngModel)]="draft.profile.upwork" name="up" /></label>
              <label>Profile photo
                <input type="file" accept="image/*" (change)="upload($event, draft.profile, 'photo', 480)" /></label>
              @if (draft.profile.photo) { <img class="preview round" [src]="draft.profile.photo" alt="" /> }
            </div>
          }
          @case ('stats') {
            <div class="panel form">
              @for (s of draft.stats; track $index) {
                <div class="row3">
                  <input type="number" [(ngModel)]="s.value" [name]="'v' + $index" placeholder="Value" />
                  <input [(ngModel)]="s.suffix" [name]="'x' + $index" placeholder="Suffix (+, %, M+)" />
                  <input [(ngModel)]="s.label" [name]="'t' + $index" placeholder="Label" />
                  <button class="btn small danger" (click)="draft.stats.splice($index, 1)">✕</button>
                </div>
              }
              <button class="btn small" (click)="draft.stats.push({ value: 0, suffix: '', label: '' })">+ Add stat</button>
            </div>
          }
          @case ('skills') {
            @for (g of draft.skills; track $index) {
              <div class="panel form">
                <label>Group<input [(ngModel)]="g.group" [name]="'g' + $index" /></label>
                <label>Skills (comma separated)
                  <input [ngModel]="g.items.join(',')" (ngModelChange)="g.items = $event.split(',')" [name]="'i' + $index" /></label>
                <button class="btn small danger" (click)="draft.skills.splice($index, 1)">Remove group</button>
              </div>
            }
            <button class="btn small" (click)="draft.skills.push({ group: 'New group', items: [] })">+ Add skill group</button>
          }
          @case ('experience') {
            @for (j of draft.experience; track $index) {
              <div class="panel form">
                <div class="two">
                  <label>Company<input [(ngModel)]="j.company" [name]="'c' + $index" /></label>
                  <label>Role<input [(ngModel)]="j.role" [name]="'ro' + $index" /></label>
                </div>
                <div class="two">
                  <label>Place<input [(ngModel)]="j.place" [name]="'pl' + $index" /></label>
                  <label>Period<input [(ngModel)]="j.period" [name]="'pe' + $index" /></label>
                </div>
                <label>Highlights (one per line)
                  <textarea rows="5" [ngModel]="j.points.join('\\n')" (ngModelChange)="j.points = $event.split('\\n')" [name]="'po' + $index"></textarea></label>
                <div class="row">
                  <button class="btn small" (click)="move(draft.experience, $index, -1)">↑</button>
                  <button class="btn small" (click)="move(draft.experience, $index, 1)">↓</button>
                  <button class="btn small danger" (click)="draft.experience.splice($index, 1)">Remove</button>
                </div>
              </div>
            }
            <button class="btn small" (click)="draft.experience.unshift({ company: '', role: '', place: '', period: '', points: [] })">+ Add experience</button>
            <div class="panel form">
              <h4>Education</h4>
              <div class="two">
                <label>School<input [(ngModel)]="draft.education.school" name="es" /></label>
                <label>Degree<input [(ngModel)]="draft.education.degree" name="ed" /></label>
              </div>
              <div class="two">
                <label>Period<input [(ngModel)]="draft.education.period" name="ep" /></label>
                <label>Note<input [(ngModel)]="draft.education.note" name="en" /></label>
              </div>
            </div>
          }
          @case ('projects') {
            @for (p of draft.projects; track $index) {
              <div class="panel form">
                <div class="two">
                  <label>Title<input [(ngModel)]="p.title" [name]="'pt' + $index" /></label>
                  <label>Your role<input [(ngModel)]="p.role" [name]="'pr' + $index" /></label>
                </div>
                <label>Description<textarea rows="3" [(ngModel)]="p.description" [name]="'pd' + $index"></textarea></label>
                <div class="two">
                  <label>Tags (comma separated)
                    <input [ngModel]="p.tags.join(',')" (ngModelChange)="p.tags = $event.split(',')" [name]="'tg' + $index" /></label>
                  <label>Category<input [(ngModel)]="p.category" [name]="'pc' + $index" /></label>
                </div>
                <label>Project link<input [(ngModel)]="p.link" [name]="'pl' + $index" placeholder="https://..." /></label>
                <label>Full details (shown when the project is opened)<textarea rows="6" [(ngModel)]="p.details" [name]="'pf' + $index"></textarea></label>
                <label>Pictures (the first one is the cover on the main page)
                  <input type="file" accept="image/*" multiple (change)="addImages($event, p)" /></label>
                <div class="thumbs">
                  @for (im of p.images; track $index) {
                    <div class="thumbbox">
                      <img [src]="im" alt="" />
                      <div class="row">
                        <button class="btn small" (click)="move(p.images, $index, -1)">&larr;</button>
                        <button class="btn small" (click)="move(p.images, $index, 1)">&rarr;</button>
                        <button class="btn small danger" (click)="p.images.splice($index, 1)">&times;</button>
                      </div>
                    </div>
                  }
                </div>
                <span class="mono muted">{{ projKb(p) }} KB / 950 KB for this project</span>
                <div class="row">
                  <button class="btn small" (click)="move(draft.projects, $index, -1)">↑</button>
                  <button class="btn small" (click)="move(draft.projects, $index, 1)">↓</button>
                  <button class="btn small danger" (click)="draft.projects.splice($index, 1)">Remove</button>
                </div>
              </div>
            }
            <button class="btn small" (click)="            draft.projects.unshift({ id: makeId(), title: '', role: '', description: '', details: '', tags: [], category: '', images: [], link: '' })">+ Add project</button>
            <button class="btn small" (click)="importGithub()">Import GitHub projects</button>
          }
                      @case ('emails') {
                        @for (m of svc.messages(); track m.id) {
                          <div class="panel">
                            <h4>{{ m.name }} &middot; <a [href]="'mailto:' + m.email">{{ m.email }}</a></h4>
                            <p class="mono muted">{{ m.createdAt | date: 'medium' }}</p>
                            <p class="msg">{{ m.message }}</p>
                            <div class="row">
                              <a class="btn small" [href]="'mailto:' + m.email">Reply</a>
                              <button class="btn small danger" (click)="removeMessage(m.id)">Delete</button>
                            </div>
                          </div>
                        } @empty {
                          <div class="panel"><p>No messages yet.</p></div>
                        }
                      }
        }

        <div class="savebar">
                      @if (tab() !== 'emails') {
                        <span class="mono muted">{{ sizeKb() }} KB</span>
                        @if (status()) { <span [class.err]="statusErr()">{{ status() }}</span> }
                        @else if (dirty()) { <span class="warn">Unsaved changes</span> }
                      }
          @if (tab() !== 'emails') { <button class="btn primary" [disabled]="saving()" (click)="save()">{{ saving() ? 'Saving…' : 'Save changes' }}</button> }
        </div>
      }
    </div>
  `,
})
export class Admin {
  svc = inject(PortfolioService);
  tabs: Tab[] = ['profile', 'stats', 'skills', 'experience', 'projects', 'emails'];
  tab = signal<Tab>('profile');
  email = '';
  password = '';
  error = signal('');
  status = signal('');
  statusErr = signal(false);
  saving = signal(false);
  draft?: Portfolio;
  private saved = '';

  constructor() {
    effect(() => {
      if (this.svc.loaded() && this.svc.isOwner() && !this.draft) {
        this.draft = this.svc.editable();
        this.saved = JSON.stringify(this.draft);
      }
    });
    window.addEventListener('beforeunload', (e) => { if (this.dirty()) e.preventDefault(); });
  }

  makeId = newId;

  importGithub() {
    if (!this.draft) return;
    const have = new Set(this.draft.projects.map((p) => p.link));
    const add = GITHUB_PROJECTS.filter((g) => !have.has(g.link)).map((g) => ({ ...g, id: newId() }));
    this.draft.projects.unshift(...add);
  }
  sizeKb() { return this.draft ? Math.round(JSON.stringify(this.draft).length / 1024) : 0; }
  projKb(p: Project) { return Math.round(JSON.stringify(p).length / 1024); }
  dirty() { return !!this.draft && JSON.stringify(this.draft) !== this.saved; }

  async login() {
    this.error.set('');
    try { await this.svc.login(this.email, this.password); }
    catch (e: any) {
      this.error.set(e?.code === 'auth/operation-not-allowed'
        ? 'Email/Password sign-in is not enabled in Firebase Authentication.'
        : 'Invalid email or password. The user must first be added in Firebase Console > Authentication > Users.');
    }
  }
  async google() {
    this.error.set('');
    try { await this.svc.loginGoogle(); }
    catch (e: any) { this.error.set('Google sign-in failed: ' + (e?.code ?? 'cancelled')); }
  }

  removeMessage(id: string) {
    if (confirm('Delete this message?')) this.svc.deleteMessage(id);
  }

  move<T>(arr: T[], i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  private resize(file: File, maxW: number, quality = 0.75): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        resolve(c.toDataURL('image/jpeg', quality));
      };
      img.src = URL.createObjectURL(file);
    });
  }

  async upload(ev: Event, target: any, key: string, maxW: number) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (file) target[key] = await this.resize(file, maxW);
  }

  async addImages(ev: Event, p: Project) {
    const input = ev.target as HTMLInputElement;
    for (const f of Array.from(input.files ?? [])) p.images.push(await this.resize(f, 1000));
    input.value = '';
  }

  async save() {
    if (!this.draft) return;
    const clean = (a: string[]) => a.map((s) => s.trim()).filter(Boolean);
    const d = structuredClone(this.draft);
    d.profile.roles = clean(d.profile.roles);
    d.skills.forEach((g) => (g.items = clean(g.items)));
    d.experience.forEach((j) => (j.points = clean(j.points)));
    d.projects.forEach((p) => (p.tags = clean(p.tags)));
    d.stats.forEach((s) => (s.value = Number(s.value) || 0));
    const big = d.projects.find((p) => this.projKb(p) > 950);
    if (big || JSON.stringify(d.profile).length > 950_000) {
      this.status.set(`"${big?.title || 'Profile'}" is too large: remove some pictures.`);
      this.statusErr.set(true);
      return;
    }
    this.saving.set(true);
    this.status.set('');
    try {
      await this.svc.save(d);
      this.draft = structuredClone(d);
      this.saved = JSON.stringify(this.draft);
      this.status.set('Saved. Your site is updated.');
      this.statusErr.set(false);
      setTimeout(() => this.status.set(''), 4000);
    } catch (e: any) {
      this.status.set('Save failed: ' + (e?.code ?? e?.message ?? 'unknown error'));
      this.statusErr.set(true);
    }
    this.saving.set(false);
  }
}
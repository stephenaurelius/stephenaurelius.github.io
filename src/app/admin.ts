import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PortfolioService } from './portfolio.service';
import { Portfolio } from './models';

type Tab = 'profile' | 'stats' | 'skills' | 'experience' | 'projects';

@Component({
  selector: 'app-admin',
  imports: [FormsModule, RouterLink],
  template: `
    <div class="admin">
      <div class="admin-top">
        <a routerLink="/" class="logo">← Site</a>
        <h3>Backoffice</h3>
        @if (svc.isOwner()) { <button class="btn small" (click)="svc.logout()">Log out</button> } @else { <span></span> }
      </div>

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
                <label>Image
                  <input type="file" accept="image/*" (change)="upload($event, p, 'image', 720)" /></label>
                @if (p.image) {
                  <img class="preview" [src]="p.image" alt="" />
                  <button class="btn small" (click)="p.image = ''">Remove image</button>
                }
                <div class="row">
                  <button class="btn small" (click)="move(draft.projects, $index, -1)">↑</button>
                  <button class="btn small" (click)="move(draft.projects, $index, 1)">↓</button>
                  <button class="btn small danger" (click)="draft.projects.splice($index, 1)">Remove</button>
                </div>
              </div>
            }
            <button class="btn small" (click)="draft.projects.unshift({ title: '', role: '', description: '', tags: [], category: '', image: '', link: '' })">+ Add project</button>
          }
        }

        <div class="savebar">
          <span class="mono muted">{{ sizeKb() }} KB / 1000 KB</span>
          @if (status()) { <span [class.err]="statusErr()">{{ status() }}</span> }
          <button class="btn primary" [disabled]="saving()" (click)="save()">{{ saving() ? 'Saving…' : 'Save changes' }}</button>
        </div>
      }
    </div>
  `,
})
export class Admin {
  svc = inject(PortfolioService);
  tabs: Tab[] = ['profile', 'stats', 'skills', 'experience', 'projects'];
  tab = signal<Tab>('profile');
  email = '';
  password = '';
  error = signal('');
  status = signal('');
  statusErr = signal(false);
  saving = signal(false);
  draft?: Portfolio;

  constructor() {
    effect(() => {
      if (this.svc.loaded() && this.svc.isOwner() && !this.draft) this.draft = structuredClone(this.svc.data());
    });
  }

  sizeKb() { return this.draft ? Math.round(JSON.stringify(this.draft).length / 1024) : 0; }

  async login() {
    this.error.set('');
    try { await this.svc.login(this.email, this.password); }
    catch { this.error.set('Invalid email or password.'); }
  }
  async google() {
    this.error.set('');
    try { await this.svc.loginGoogle(); }
    catch { this.error.set('Google sign-in failed or was cancelled.'); }
  }

  move<T>(arr: T[], i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= arr.length) return;
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  upload(ev: Event, target: any, key: string, maxW: number) {
    const file = (ev.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      target[key] = c.toDataURL('image/jpeg', 0.8);
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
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
    if (JSON.stringify(d).length > 1_000_000) {
      this.status.set('Too large for one document: use smaller or fewer images.');
      this.statusErr.set(true);
      return;
    }
    this.saving.set(true);
    this.status.set('');
    try {
      await this.svc.save(d);
      this.draft = structuredClone(d);
      this.status.set('Saved. Your site is updated.');
      this.statusErr.set(false);
    } catch {
      this.status.set('Save failed (check your Firestore rules and sign-in).');
      this.statusErr.set(true);
    }
    this.saving.set(false);
  }
}

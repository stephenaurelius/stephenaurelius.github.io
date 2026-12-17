import { Component, OnDestroy, OnInit, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PortfolioService } from './portfolio.service';
import { Project } from './models';
import { Game } from './game';
import { scrollToEl } from './scroll';
import { CountDirective, RevealDirective, TiltDirective } from './effects';

@Component({
  selector: 'app-home',
  host: { '(click)': 'anchorClick($event)' },
  imports: [RouterLink, FormsModule, Game, RevealDirective, CountDirective, TiltDirective],
  template: `
    @let p = svc.data().profile;
    <header class="nav">
      <a href="#home" class="logo">{{ initials() }}<span>.</span></a>
      <button class="burger" type="button" (click)="menu.set(!menu())" [class.on]="menu()" aria-label="Menu"><span></span><span></span><span></span></button>
      <nav [class.open]="menu()" (click)="menu.set(false)">
        <a href="#about">About</a><a href="#skills">Skills</a><a href="#experience">Experience</a>
        <a href="#projects">Projects</a><a href="#contact">Contact</a><a routerLink="/admin" class="admin-link" title="Admin">&#9881; Admin</a>
      </nav>
    </header>

    <main>
      <section id="home" class="hero">
        <div class="hero-text">
          <p class="mono eyebrow" appReveal>&gt; hello, world. i'm</p>
          <h1 appReveal>{{ p.name }}</h1>
          <h2 appReveal><span>{{ typed() }}</span><span class="caret">|</span></h2>
          <p class="lead" appReveal>{{ p.summary }}</p>
          <div class="cta" appReveal>
            <a class="btn primary" href="#projects">View projects</a>
            <a class="btn" href="#contact">Get in touch</a>
          </div>
          <div class="socials" appReveal>
            @if (p.linkedin) { <a [href]="p.linkedin" target="_blank" rel="noopener">LinkedIn ↗</a> }
            @if (p.github) { <a [href]="p.github" target="_blank" rel="noopener">GitHub ↗</a> }
            @if (p.upwork) { <a [href]="p.upwork" target="_blank" rel="noopener">Upwork ↗</a> }
            @if (p.email) { <a [href]="'mailto:' + p.email">Email ↗</a> }
          </div>
        </div>
        <div class="hero-art" appReveal>
          <div class="avatar">
            <div class="ring r1"></div><div class="ring r2"></div>
            <div class="initials">{{ initials() }}</div>
            @if (p.photo) { <img [src]="p.photo" [alt]="p.name" (error)="hide($event)" /> }
          </div>
        </div>
        <a href="#about" class="scroll-hint mono">scroll ↓</a>
      </section>

      <section id="about">
        <h3 class="section-title" appReveal><span class="mono">01.</span> About</h3>
        <div class="stats">
          @for (s of svc.data().stats; track $index) {
            <div class="stat" appReveal><b [appCount]="s.value" [suffix]="s.suffix"></b><span>{{ s.label }}</span></div>
          }
        </div>
      </section>

      <section id="skills">
        <h3 class="section-title" appReveal><span class="mono">02.</span> Skills</h3>
        <div class="skills">
          @for (g of svc.data().skills; track $index) {
            <div class="skill-card" appReveal>
              <h4>{{ g.group }}</h4>
              <div class="chips">@for (i of g.items; track $index) { <span class="chip">{{ i }}</span> }</div>
            </div>
          }
        </div>
      </section>

      <section id="experience">
        <h3 class="section-title" appReveal><span class="mono">03.</span> Experience</h3>
        <div class="timeline">
          @for (j of svc.data().experience; track $index) {
            <div class="job" appReveal>
              <h4>{{ j.role }} · <span>{{ j.company }}</span></h4>
              <div class="meta mono">{{ j.place }} · {{ j.period }}</div>
              <ul>@for (pt of j.points; track $index) { <li>{{ pt }}</li> }</ul>
            </div>
          }
        </div>
        @let e = svc.data().education;
        <p class="edu mono" appReveal>🎓 {{ e.degree }}, {{ e.school }} ({{ e.period }}) — {{ e.note }}</p>
      </section>

      <section id="projects">
        <h3 class="section-title" appReveal><span class="mono">04.</span> Projects</h3>
        <div class="filters">
          @for (c of categories(); track c) {
            <button [class.on]="c === filter()" (click)="filter.set(c); page.set(0)">{{ c }}</button>
          }
        </div>
        <div class="carousel">
          @if (pages() > 1) { <button class="side-arrow prev" type="button" (click)="go(-1)" [disabled]="curPage() === 0" aria-label="Previous projects">&#8249;</button> }
        <div class="grid">
          @for (pr of pageItems(); track pr.title + $index) {
            <article class="card" appReveal appTilt (click)="open.set(pr)" tabindex="0" (keydown.enter)="open.set(pr)">
              <div class="thumb" [style.background-image]="pr.images[0] ? 'url(' + pr.images[0] + ')' : null">
                @if (!pr.images[0]) { {{ pr.title.slice(0, 2).toUpperCase() }} }
              </div>
              <div class="body">
                <h4>{{ pr.title }}</h4>
                @if (pr.role) { <div class="role mono">{{ pr.role }}</div> }
                <p>{{ pr.description }}</p>
                <div class="chips">@for (t of pr.tags; track $index) { <span class="chip">{{ t }}</span> }</div>
                <div class="actions"><span class="link">View details &rarr;</span></div>
              </div>
            </article>
          }
        </div>
          @if (pages() > 1) { <button class="side-arrow next" type="button" (click)="go(1)" [disabled]="curPage() >= pages() - 1" aria-label="Next projects">&#8250;</button> }
        </div>
        @if (pages() > 1) { <div class="pager mono">{{ curPage() + 1 }} / {{ pages() }}</div> }
      </section>

      <section id="contact">
        <h3 class="section-title" appReveal><span class="mono">05.</span> Contact</h3>
        <div class="contact" appReveal>
          <p class="lead">Open to freelance and full-time opportunities. Let's build something great.</p>
          <button class="btn primary big" (click)="sent.set(false); contactOpen.set(true)">Contact me</button>
          <p class="mono muted">{{ p.email }} · {{ p.phone }} · {{ p.location }}</p>
        </div>
      </section>
    </main>

    <app-game />

    @if (open(); as pr) {
      <div class="modal-bg" (click)="open.set(null)">
        <div class="modal" (click)="$event.stopPropagation()">
          <button class="close" (click)="open.set(null)" aria-label="Close">&times;</button>
          <h3>{{ pr.title }}</h3>
          @if (pr.role) { <div class="role mono">{{ pr.role }}</div> }
          @if (pr.images.length) {
            <div class="gallery">
              <img class="big-img" [src]="pr.images[imgIdx()]" [alt]="pr.title" />
              @if (pr.images.length > 1) {
                <button class="nav-btn prev" (click)="step(-1)" aria-label="Previous">&lsaquo;</button>
                <button class="nav-btn next" (click)="step(1)" aria-label="Next">&rsaquo;</button>
                <div class="strip">
                  @for (im of pr.images; track $index) {
                    <img [src]="im" alt="" [class.on]="$index === imgIdx()" (click)="imgIdx.set($index)" />
                  }
                </div>
              }
            </div>
          }
          <p class="desc">{{ pr.description }}</p>
          @if (pr.details) { <p class="desc full">{{ pr.details }}</p> }
          <div class="chips">@for (t of pr.tags; track $index) { <span class="chip">{{ t }}</span> }</div>
          @if (pr.link) { <a class="btn primary" [href]="pr.link" target="_blank" rel="noopener">Visit project &nearr;</a> }
        </div>
      </div>
    }

    @if (contactOpen()) {
      <div class="modal-bg" (click)="contactOpen.set(false)">
        <form class="modal narrow" (click)="$event.stopPropagation()" (ngSubmit)="send()">
          <button type="button" class="close" (click)="contactOpen.set(false)" aria-label="Close">&times;</button>
          <h3>Contact me</h3>
          @if (sent()) {
            <p class="lead">Thank you! Your message has been sent. I'll get back to you soon.</p>
          } @else {
            <label>Name<input name="cn" [(ngModel)]="cName" required maxlength="100" /></label>
            <label>Email<input name="ce" type="email" [(ngModel)]="cEmail" required maxlength="200" /></label>
            <label>Message<textarea name="cm" rows="5" [(ngModel)]="cMsg" required maxlength="2000"></textarea></label>
            @if (cErr()) { <p class="err">{{ cErr() }}</p> }
            <button class="btn primary" type="submit" [disabled]="sending()">{{ sending() ? 'Sending...' : 'Send message' }}</button>
          }
        </form>
      </div>
    }

    <footer class="mono">
      © {{ year }} {{ p.name }} · <a routerLink="/admin" class="muted">admin</a>
    </footer>
  `,
})
export class Home implements OnInit, OnDestroy {
  svc = inject(PortfolioService);
  year = new Date().getFullYear();
  typed = signal('');
  filter = signal('All');
  private timer?: ReturnType<typeof setTimeout>;

  initials = computed(() =>
    this.svc.data().profile.name.split(' ').filter(Boolean).map((w) => w[0]).join('').slice(0, 2).toUpperCase());
  categories = computed(() => [
    'All', ...new Set(this.svc.data().projects.map((p) => p.category).filter(Boolean)),
  ]);
  shown = computed(() => {
    const f = this.filter();
    const all = this.svc.data().projects;
    return f === 'All' || !this.categories().includes(f) ? all : all.filter((p) => p.category === f);
  });

  menu = signal(false);
  page = signal(0);
  readonly perPage = 3;
  pages = computed(() => Math.max(1, Math.ceil(this.shown().length / this.perPage)));
  curPage = computed(() => Math.min(this.page(), this.pages() - 1));
  pageItems = computed(() => this.shown().slice(this.curPage() * this.perPage, (this.curPage() + 1) * this.perPage));
  go(d: number) { this.page.set(Math.max(0, Math.min(this.pages() - 1, this.curPage() + d))); }

  open = signal<Project | null>(null);
  imgIdx = signal(0);
  contactOpen = signal(false);
  sent = signal(false);
  sending = signal(false);
  cErr = signal('');
  cName = '';
  cEmail = '';
  cMsg = '';

  constructor() {
    effect(() => { this.open(); this.imgIdx.set(0); });
  }

  step(d: number) {
    const n = this.open()?.images.length ?? 0;
    if (n) this.imgIdx.set((this.imgIdx() + d + n) % n);
  }

  async send() {
    this.cErr.set('');
    this.sending.set(true);
    try {
      await this.svc.sendMessage(this.cName.trim(), this.cEmail.trim(), this.cMsg.trim());
      this.sent.set(true);
      this.cName = this.cEmail = this.cMsg = '';
    } catch {
      this.cErr.set('Could not send right now. Please email me directly instead.');
    }
    this.sending.set(false);
  }

  anchorClick(e: Event) {
    const a = (e.target as HTMLElement).closest('a');
    const href = a?.getAttribute('href');
    if (!href || !href.startsWith('#') || href.startsWith('#/')) return;
    e.preventDefault();
    const el = document.getElementById(href.slice(1));
    if (el) scrollToEl(el);
  }

  hide(e: Event) { (e.target as HTMLElement).style.display = 'none'; }

  ngOnInit() {
    let ri = 0, ci = 0, del = false;
    const tick = () => {
      const roles = this.svc.data().profile.roles.filter(Boolean);
      if (roles.length) {
        ri %= roles.length;
        const w = roles[ri];
        ci = Math.min(ci + (del ? -1 : 1), w.length);
        this.typed.set(w.slice(0, ci));
        let t = del ? 40 : 85;
        if (!del && ci === w.length) { del = true; t = 1500; }
        else if (del && ci <= 0) { del = false; ri++; t = 350; }
        this.timer = setTimeout(tick, t);
      } else this.timer = setTimeout(tick, 500);
    };
    tick();
  }
  ngOnDestroy() { clearTimeout(this.timer); }
}

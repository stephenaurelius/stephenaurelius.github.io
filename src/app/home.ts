import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PortfolioService } from './portfolio.service';
import { CountDirective, RevealDirective, TiltDirective } from './effects';

@Component({
  selector: 'app-home',
  imports: [RouterLink, RevealDirective, CountDirective, TiltDirective],
  template: `
    @let p = svc.data().profile;
    <header class="nav">
      <a href="#home" class="logo">{{ initials() }}<span>.</span></a>
      <nav>
        <a href="#about">About</a><a href="#skills">Skills</a><a href="#experience">Experience</a>
        <a href="#projects">Projects</a><a href="#contact">Contact</a>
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
            <button [class.on]="c === filter()" (click)="filter.set(c)">{{ c }}</button>
          }
        </div>
        <div class="grid">
          @for (pr of shown(); track pr.title + $index) {
            <article class="card" appReveal appTilt>
              <div class="thumb" [style.background-image]="pr.image ? 'url(' + pr.image + ')' : null">
                @if (!pr.image) { {{ pr.title.slice(0, 2).toUpperCase() }} }
              </div>
              <div class="body">
                <h4>{{ pr.title }}</h4>
                @if (pr.role) { <div class="role mono">{{ pr.role }}</div> }
                <p>{{ pr.description }}</p>
                <div class="chips">@for (t of pr.tags; track $index) { <span class="chip">{{ t }}</span> }</div>
                @if (pr.link) { <div class="actions"><a class="link" [href]="pr.link" target="_blank" rel="noopener">View project ↗</a></div> }
              </div>
            </article>
          }
        </div>
      </section>

      <section id="contact">
        <h3 class="section-title" appReveal><span class="mono">05.</span> Contact</h3>
        <div class="contact" appReveal>
          <p class="lead">Open to freelance and full-time opportunities. Let's build something great.</p>
          <a class="btn primary big" [href]="'mailto:' + p.email">Say hello</a>
          <p class="mono muted">{{ p.email }} · {{ p.phone }} · {{ p.location }}</p>
        </div>
      </section>
    </main>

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

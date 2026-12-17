import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { scrollToEl } from './scroll';

interface Puff { x: number; y: number; vx: number; vy: number; t: number; life: number; r: number }

const GATES = [
  { id: 'about', label: 'About', icon: '👤' },
  { id: 'skills', label: 'Skills', icon: '🧩' },
  { id: 'experience', label: 'Experience', icon: '💼' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'contact', label: 'Contact', icon: '✉️' },
];
const CLICKABLE = '.card, .btn, .nav a, .filters button, .socials a, .scroll-hint, .contact button';
const MAX_SPEED = 560;

@Component({
  selector: 'app-game',
  template: `
    <div class="gate-col" #gateCol>
      @for (g of gates; track g.id) {
        <button class="gate" type="button" [attr.data-id]="g.id" (click)="go(g.id)" [attr.aria-label]="'Go to ' + g.label">
          <span class="ic">{{ g.icon }}</span><span class="lbl mono">{{ g.label }}</span>
        </button>
      }
    </div>

    <div class="game-root" [class.off]="!on()">
      <canvas #fx class="fx"></canvas>
      <div class="car" #car>
        <div class="car-flip" #flip>
          <svg viewBox="0 0 140 84" aria-hidden="true">
            <defs>
              <linearGradient id="cbody" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#8b5cf6" /><stop offset="1" stop-color="#3b2a8f" />
              </linearGradient>
            </defs>
            <ellipse cx="72" cy="80" rx="62" ry="4" fill="rgba(0,0,0,.35)" />
            <!-- corgi -->
            <ellipse cx="68" cy="48" rx="15" ry="9" fill="#e8943a" />
            <ellipse cx="72" cy="50" rx="9" ry="6" fill="#fff" />
            <path d="M54 24 L50 4 L66 15 Z" fill="#e8943a" /><path d="M56 21 L54 10 L62 16 Z" fill="#f6b7a4" />
            <path d="M90 24 L94 4 L78 15 Z" fill="#e8943a" /><path d="M88 21 L90 10 L82 16 Z" fill="#f6b7a4" />
            <ellipse cx="72" cy="28" rx="19" ry="16" fill="#e8943a" />
            <path d="M72 14 Q66 28 70 40 Q80 44 90 36 Q82 30 76 14 Z" fill="#fff" />
            <ellipse cx="84" cy="34" rx="10" ry="7.5" fill="#fff" />
            <ellipse cx="91" cy="31.5" rx="3.4" ry="2.6" fill="#1a1a2e" />
            <path d="M82 38 Q85 47 90 39 Z" fill="#ff6b9a" />
            <rect x="57" y="18" width="34" height="11" rx="5.5" fill="rgba(0,229,255,.28)" stroke="#00e5ff" stroke-width="1.6" />
            <circle cx="70" cy="23.5" r="2.6" fill="#1a1a2e" /><circle cx="82" cy="23.5" r="2.6" fill="#1a1a2e" />
            <circle cx="71" cy="22.6" r=".9" fill="#fff" /><circle cx="83" cy="22.6" r=".9" fill="#fff" />
            <!-- steering wheel + paws -->
            <path d="M99 48 L95 36" stroke="#1a1a2e" stroke-width="3" stroke-linecap="round" />
            <ellipse cx="94" cy="35" rx="6" ry="2.2" fill="none" stroke="#00e5ff" stroke-width="2" transform="rotate(-20 94 35)" />
            <circle cx="93" cy="36" r="3.4" fill="#fff" />
            <!-- car -->
            <path d="M5 60 Q5 49 18 47 L54 45 L100 45 Q120 45 129 51 Q137 55 137 61 L137 65 Q137 69 133 69 L9 69 Q5 69 5 65 Z" fill="url(#cbody)" />
            <path d="M5 58 L137 58" stroke="#00e5ff" stroke-width="2" opacity=".8" />
            <path d="M96 46 L104 31 L108 31 L106 46 Z" fill="rgba(0,229,255,.35)" stroke="#00e5ff" stroke-width="1.4" />
            <circle cx="132" cy="55" r="4.2" fill="#fff6a8" /><path d="M136 55 L150 50 L150 60 Z" fill="rgba(255,246,168,.18)" />
            <rect x="4" y="52" width="5" height="5" rx="2" fill="#ff3d9a" />
            <g class="wheel" #w1><circle cx="36" cy="69" r="12" fill="#10122a" stroke="#00e5ff" stroke-width="2" />
              <path d="M36 59 V79 M26 69 H46 M29 62 L43 76 M43 62 L29 76" stroke="#8b93b8" stroke-width="1.4" /></g>
            <g class="wheel" #w2><circle cx="110" cy="69" r="12" fill="#10122a" stroke="#00e5ff" stroke-width="2" />
              <path d="M110 59 V79 M100 69 H120 M103 62 L117 76 M117 62 L103 76" stroke="#8b93b8" stroke-width="1.4" /></g>
          </svg>
        </div>
        <span class="honk mono" #honk>BEEP BEEP!</span>
      </div>
    </div>

    <div class="toast mono" #toast></div>

    <div class="hud">
      <button class="drive-toggle mono" type="button" (click)="toggle()" [class.on]="on()">{{ on() ? '🐶 Drive: ON' : '🐶 Drive: OFF' }}</button>
      @if (on()) {
        <span class="hint mono" #hint>Mouse or arrow keys to drive &middot; Enter to open &middot; Space to honk &middot; drive into a gate to travel</span>
      }
    </div>
  `,
})
export class Game implements AfterViewInit, OnDestroy {
  private zone = inject(NgZone);
  gates = GATES;
  on = signal(false);

  @ViewChild('car', { static: true }) carRef!: ElementRef<HTMLElement>;
  @ViewChild('flip', { static: true }) flipRef!: ElementRef<HTMLElement>;
  @ViewChild('fx', { static: true }) fxRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('w1', { static: true }) w1!: ElementRef<SVGGElement>;
  @ViewChild('w2', { static: true }) w2!: ElementRef<SVGGElement>;
  @ViewChild('honk', { static: true }) honkRef!: ElementRef<HTMLElement>;
  @ViewChild('toast', { static: true }) toastRef!: ElementRef<HTMLElement>;
  @ViewChild('gateCol', { static: true }) gateColRef!: ElementRef<HTMLElement>;

  private raf = 0;
  private x = 0; private y = 0; private vx = 0; private vy = 0;
  private face = 1; private wheel = 0;
  private mouse: { x: number; y: number } | null = null;
  private mode: 'mouse' | 'keys' = 'mouse';
  private keys = new Set<string>();
  private puffs: Puff[] = [];
  private puffT = 0;
  private armed = true;
  private dwell = 0; private dwellId = '';
  private hover: HTMLElement | null = null;
  private last = 0;
  private audio?: AudioContext;
  private toastTimer?: ReturnType<typeof setTimeout>;
  private cleanup: (() => void)[] = [];

  ngAfterViewInit() {
    const wide = matchMedia('(pointer: fine)').matches && innerWidth >= 820;
    this.on.set(wide && localStorage.getItem('drive') !== 'off');
    this.x = innerWidth * 0.5;
    this.y = innerHeight * 0.72;
    this.zone.runOutsideAngular(() => {
      const on = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void) => {
        window.addEventListener(t, f as EventListener);
        this.cleanup.push(() => window.removeEventListener(t, f as EventListener));
      };
      on('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        this.mouse = { x: e.clientX, y: e.clientY };
        this.mode = 'mouse';
      });
      on('keydown', (e) => this.keydown(e));
      on('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
      on('blur', () => this.keys.clear());
      on('resize', () => this.sizeCanvas());
      this.sizeCanvas();
      this.last = performance.now();
      this.raf = requestAnimationFrame((t) => this.loop(t));
    });
  }

  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    this.cleanup.forEach((f) => f());
    this.hover?.classList.remove('car-hover');
  }

  toggle() {
    this.on.update((v) => !v);
    localStorage.setItem('drive', this.on() ? 'on' : 'off');
    this.keys.clear();
  }

  go(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const g = GATES.find((x) => x.id === id)!;
    scrollToEl(el);
    this.say(`${g.icon} Arrived: ${g.label}`);
    this.flipRef.nativeElement.classList.remove('pop');
    void this.flipRef.nativeElement.offsetWidth;
    this.flipRef.nativeElement.classList.add('pop');
  }

  private say(msg: string) {
    const t = this.toastRef.nativeElement;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
  }

  private sizeCanvas() {
    const c = this.fxRef.nativeElement;
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    c.getContext('2d')!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private typing() {
    const a = document.activeElement as HTMLElement | null;
    return !!a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable);
  }
  private modalOpen() { return !!document.querySelector('.modal-bg'); }

  private keydown(e: KeyboardEvent) {
    if (!this.on() || this.typing() || this.modalOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const drive = ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'];
    const bodyFocus = document.activeElement === document.body || !document.activeElement;
    if (drive.includes(k)) {
      this.keys.add(k);
      this.mode = 'keys';
      if (k.startsWith('arrow')) e.preventDefault();
    } else if ((k === ' ' || k === 'h') && (bodyFocus || k === 'h')) {
      e.preventDefault();
      this.honk();
    } else if (k === 'enter' && bodyFocus && this.hover) {
      e.preventDefault();
      this.hover.click();
    }
  }

  private honk() {
    const h = this.honkRef.nativeElement;
    h.classList.add('on');
    setTimeout(() => h.classList.remove('on'), 600);
    try {
      this.audio ??= new AudioContext();
      const ctx = this.audio;
      [392, 330].forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'square'; o.frequency.value = f;
        g.gain.setValueAtTime(0.04, ctx.currentTime + i * 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.2 + 0.18);
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.2); o.stop(ctx.currentTime + i * 0.2 + 0.2);
      });
    } catch { /* audio unavailable */ }
  }

  private loop(now: number) {
    this.raf = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.updateGates(dt);
    if (!this.on()) { this.setHover(null); return; }
    this.drive(dt, now);
    this.render(dt, now);
  }

  private drive(dt: number, now: number) {
    if (this.mode === 'keys') {
      const k = this.keys;
      const ax = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0);
      const ay = (k.has('arrowdown') || k.has('s') ? 1 : 0) - (k.has('arrowup') || k.has('w') ? 1 : 0);
      const m = Math.hypot(ax, ay) || 1;
      this.vx += (ax / m) * 1900 * dt;
      this.vy += (ay / m) * 1900 * dt;
      const f = Math.exp(-2.4 * dt);
      this.vx *= f; this.vy *= f;
    } else if (this.mouse) {
      const dx = this.mouse.x - this.x, dy = this.mouse.y - this.y;
      const d = Math.hypot(dx, dy);
      const want = d < 12 ? 0 : Math.min(MAX_SPEED, d * 4);
      const tx = d ? (dx / d) * want : 0, ty = d ? (dy / d) * want : 0;
      const k = Math.min(1, dt * 5);
      this.vx += (tx - this.vx) * k; this.vy += (ty - this.vy) * k;
    }
    const sp = Math.hypot(this.vx, this.vy);
    if (sp > MAX_SPEED) { this.vx *= MAX_SPEED / sp; this.vy *= MAX_SPEED / sp; }
    this.x = Math.min(innerWidth - 50, Math.max(50, this.x + this.vx * dt));
    this.y = Math.min(innerHeight - 40, Math.max(50, this.y + this.vy * dt));
    if (this.x <= 50 || this.x >= innerWidth - 50) this.vx = 0;
    if (this.y <= 50 || this.y >= innerHeight - 40) this.vy = 0;

    // Driving towards the top/bottom edge scrolls the page like a camera following the car.
    if (this.y > innerHeight - 140 && this.vy > 80) window.scrollTo({ top: scrollY + this.vy * dt * 1.1, behavior: 'instant' });
    if (this.y < 150 && this.vy < -80) window.scrollTo({ top: scrollY + this.vy * dt * 1.1, behavior: 'instant' });

    if (Math.abs(this.vx) > 25) this.face = Math.sign(this.vx);
    this.wheel += (Math.hypot(this.vx, this.vy) * dt / 12) * (180 / Math.PI) * this.face;
    if (sp > 110) {
      this.puffT += dt;
      if (this.puffT > 0.035) {
        this.puffT = 0;
        this.puffs.push({
          x: this.x - this.face * 66, y: this.y + 12, vx: -this.face * 40 + (Math.random() - 0.5) * 30,
          vy: -16 + (Math.random() - 0.5) * 24, t: 0, life: 0.55 + Math.random() * 0.25, r: 3 + Math.random() * 3,
        });
      }
    }
    if (this.mouse || this.mode === 'keys') document.querySelector('.hint')?.classList.add('fade');

    const under = document.elementFromPoint(this.x, this.y - 10)?.closest(CLICKABLE) as HTMLElement | null;
    this.setHover(under);
    void now;
  }

  private setHover(el: HTMLElement | null) {
    if (el === this.hover) return;
    this.hover?.classList.remove('car-hover');
    this.hover = el;
    el?.classList.add('car-hover');
  }

  private render(dt: number, now: number) {
    const sp = Math.hypot(this.vx, this.vy) / MAX_SPEED;
    const bob = Math.sin(now / 55) * sp * 1.6 + Math.sin(now / 420) * 0.8;
    const tilt = Math.max(-14, Math.min(14, (this.vy / MAX_SPEED) * 16)) * this.face;
    this.carRef.nativeElement.style.transform = `translate(${this.x - 70}px, ${this.y - 62 + bob}px)`;
    this.flipRef.nativeElement.style.transform = `rotate(${tilt}deg) scaleX(${this.face})`;
    this.w1.nativeElement.style.transform = `rotate(${this.wheel}deg)`;
    this.w2.nativeElement.style.transform = `rotate(${this.wheel}deg)`;

    const c = this.fxRef.nativeElement.getContext('2d')!;
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (!this.puffs.length) return;
    c.globalCompositeOperation = 'lighter';
    this.puffs = this.puffs.filter((p) => (p.t += dt) < p.life);
    for (const p of this.puffs) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      const k = p.t / p.life;
      const r = p.r + k * 12;
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      const col = k < 0.5 ? '0,229,255' : '139,92,246';
      g.addColorStop(0, `rgba(${col},${0.55 * (1 - k)})`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.beginPath(); c.arc(p.x, p.y, r, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'source-over';
  }

  private updateGates(dt: number) {
    const btns = Array.from(this.gateColRef.nativeElement.querySelectorAll<HTMLElement>('.gate'));
    let current = '';
    for (const g of GATES) {
      const s = document.getElementById(g.id);
      if (s && s.getBoundingClientRect().top <= innerHeight * 0.4) current = g.id;
    }
    let over: HTMLElement | null = null;
    const driving = this.on();
    for (const b of btns) {
      b.classList.toggle('active', b.dataset['id'] === current);
      if (!driving) continue;
      const r = b.getBoundingClientRect();
      if (this.x > r.left - 22 && this.x < r.right + 22 && this.y > r.top - 22 && this.y < r.bottom + 22) over = b;
    }
    btns.forEach((b) => b.classList.toggle('near', b === over));
    if (!over) {
      this.armed = true;
      if (this.dwell > 0) this.dwell = Math.max(0, this.dwell - dt * 2);
      btns.forEach((b) => b.style.setProperty('--p', '0'));
      return;
    }
    if (!this.armed) return;
    const id = over.dataset['id']!;
    if (id !== this.dwellId) { this.dwellId = id; this.dwell = 0; }
    this.dwell += dt;
    over.style.setProperty('--p', String(Math.min(1, this.dwell / 0.55)));
    if (this.dwell >= 0.55) {
      this.armed = false;
      this.dwell = 0;
      this.go(id);
    }
  }
}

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
      <div class="dog" #dog>
        <div class="dog-flip" #flip>
          <svg viewBox="0 -10 150 110" aria-hidden="true">
            <ellipse cx="62" cy="91" rx="44" ry="4" fill="rgba(15,23,42,.14)" />
            <!-- far legs -->
            <g class="lfB"><rect x="39.5" y="64" width="9" height="24" rx="4.5" fill="#d98428" /><ellipse cx="44" cy="87" rx="6" ry="3.4" fill="#f4ece0" /></g>
            <g class="lfF"><rect x="79.5" y="64" width="9" height="24" rx="4.5" fill="#d98428" /><ellipse cx="84" cy="87" rx="6" ry="3.4" fill="#f4ece0" /></g>
            <!-- tail -->
            <g class="tail"><ellipse cx="20" cy="49" rx="10" ry="7.5" fill="#f0a04b" /><ellipse cx="14" cy="49" rx="5" ry="5" fill="#fff" /></g>
            <!-- body -->
            <ellipse cx="60" cy="56" rx="37" ry="19" fill="#f0a04b" />
            <ellipse cx="62" cy="68" rx="28" ry="8" fill="#fff" />
            <ellipse cx="92" cy="58" rx="10" ry="13" fill="#fff" />
            <path d="M30 48 Q52 38 76 46 Q60 54 32 54 Z" fill="#e08a2c" opacity=".55" />
            <!-- near legs -->
            <g class="lnB"><rect x="31.5" y="64" width="9" height="24" rx="4.5" fill="#f0a04b" /><ellipse cx="36" cy="87" rx="6" ry="3.4" fill="#fff" /></g>
            <g class="lnF"><rect x="71.5" y="64" width="9" height="24" rx="4.5" fill="#f0a04b" /><ellipse cx="76" cy="87" rx="6" ry="3.4" fill="#fff" /></g>
            <!-- head -->
            <g class="head">
              <path d="M94 56 Q104 63 114 55" stroke="#2f6bff" stroke-width="5" fill="none" stroke-linecap="round" />
              <circle cx="104" cy="63" r="3.6" fill="#00c2ff" stroke="#fff" stroke-width="1" />
              <g class="earA"><path d="M94 24 L87 1 L108 17 Z" fill="#d98428" /><path d="M96 20 L92 7 L103 16 Z" fill="#f6b7a4" /></g>
              <ellipse cx="106" cy="36" rx="21" ry="18" fill="#f0a04b" />
              <g class="earB"><path d="M106 20 L112 -4 L126 22 Z" fill="#f0a04b" /><path d="M109 18 L112 3 L120 19 Z" fill="#f6b7a4" /></g>
              <path d="M104 20 Q107 32 114 40 L109 45 Q99 36 99 22 Z" fill="#fff" />
              <ellipse cx="121" cy="43" rx="14" ry="10" fill="#fff" />
              <ellipse cx="108" cy="43" rx="4.5" ry="2.6" fill="#ff9db8" opacity=".55" />
              <g class="eyeA"><circle cx="110" cy="31" r="5.4" fill="#fff" stroke="#1a1a2e" stroke-width="1" /><circle class="pupA" cx="110" cy="31" r="3.4" fill="#1a1a2e" /><circle class="glintA" cx="111.2" cy="29.6" r="1.2" fill="#fff" /></g>
              <g class="eyeB"><circle cx="124" cy="31" r="4.8" fill="#fff" stroke="#1a1a2e" stroke-width="1" /><circle class="pupB" cx="124" cy="31" r="3.1" fill="#1a1a2e" /><circle class="glintB" cx="125" cy="29.8" r="1.1" fill="#fff" /></g>
              <ellipse cx="133" cy="38" rx="4.4" ry="3.3" fill="#1a1a2e" /><ellipse cx="131.8" cy="36.8" rx="1.3" ry=".8" fill="#fff" opacity=".7" />
              <path class="mouthC" d="M120 47 Q127 53 134 46" stroke="#1a1a2e" stroke-width="1.8" fill="none" stroke-linecap="round" />
              <g class="mouthO"><path d="M119 46 Q127 62 135 45 Z" fill="#7a1f35" /><g class="tongue"><ellipse cx="127.5" cy="54.5" rx="4.6" ry="5.6" fill="#ff7aa2" /><path d="M127.5 50 V58" stroke="#e85a85" stroke-width="1" /></g></g>
            </g>
          </svg>
        </div>
        <span class="bark mono" #bark>WOOF!</span>
      </div>
    </div>

    <div class="toast mono" #toast></div>

    <div class="hud">
      <button class="drive-toggle mono" type="button" (click)="toggle()" [class.on]="on()">{{ on() ? '🐶 Play: ON' : '🐶 Play: OFF' }}</button>
      @if (on()) {
        <span class="hint mono">Move your mouse or use arrow keys to run &middot; Enter to open &middot; Space to bark &middot; run into a gate to travel</span>
      }
    </div>
  `,
})
export class Game implements AfterViewInit, OnDestroy {
  private zone = inject(NgZone);
  gates = GATES;
  on = signal(false);

  @ViewChild('dog', { static: true }) dogRef!: ElementRef<HTMLElement>;
  @ViewChild('flip', { static: true }) flipRef!: ElementRef<HTMLElement>;
  @ViewChild('fx', { static: true }) fxRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('bark', { static: true }) barkRef!: ElementRef<HTMLElement>;
  @ViewChild('toast', { static: true }) toastRef!: ElementRef<HTMLElement>;
  @ViewChild('gateCol', { static: true }) gateColRef!: ElementRef<HTMLElement>;

  private p!: Record<string, HTMLElement>;
  private raf = 0;
  private x = 0; private y = 0; private vx = 0; private vy = 0;
  private face = 1; private phase = 0; private tailPhase = 0;
  private mouse: { x: number; y: number } | null = null;
  private mode: 'mouse' | 'keys' = 'mouse';
  private keys = new Set<string>();
  private puffs: Puff[] = [];
  private puffT = 0;
  private armed = true;
  private dwell = 0; private dwellId = '';
  private hover: HTMLElement | null = null;
  private last = 0;
  private nextBlink = 0; private blinkUntil = 0; private barkUntil = 0;
  private audio?: AudioContext;
  private toastTimer?: ReturnType<typeof setTimeout>;
  private cleanup: (() => void)[] = [];

  ngAfterViewInit() {
    const root = this.dogRef.nativeElement;
    const names = ['lfB', 'lfF', 'lnB', 'lnF', 'tail', 'head', 'earA', 'earB', 'eyeA', 'eyeB', 'pupA', 'pupB', 'glintA', 'glintB', 'mouthC', 'mouthO', 'tongue'];
    this.p = Object.fromEntries(names.map((n) => [n, root.querySelector<HTMLElement>('.' + n)!]));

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
    } else if ((k === ' ' && bodyFocus) || k === 'b') {
      e.preventDefault();
      if (!e.repeat) this.woof();
    } else if (k === 'enter' && bodyFocus && this.hover) {
      e.preventDefault();
      this.hover.click();
    }
  }

  private woof() {
    this.barkUntil = performance.now() + 700;
    const b = this.barkRef.nativeElement;
    b.classList.remove('on');
    void b.offsetWidth;
    b.classList.add('on');
    setTimeout(() => b.classList.remove('on'), 650);
    try {
      this.audio ??= new AudioContext();
      const ctx = this.audio;
      [0, 0.24].forEach((d) => {
        const t0 = ctx.currentTime + d;
        const o = ctx.createOscillator(), o2 = ctx.createOscillator();
        const f = ctx.createBiquadFilter(), g = ctx.createGain();
        o.type = 'sawtooth'; o2.type = 'square';
        o.frequency.setValueAtTime(640, t0); o.frequency.exponentialRampToValueAtTime(210, t0 + 0.14);
        o2.frequency.setValueAtTime(330, t0); o2.frequency.exponentialRampToValueAtTime(120, t0 + 0.14);
        f.type = 'bandpass'; f.frequency.setValueAtTime(1100, t0); f.frequency.exponentialRampToValueAtTime(500, t0 + 0.14); f.Q.value = 1.2;
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.28, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
        o.connect(f); o2.connect(f); f.connect(g).connect(ctx.destination);
        o.start(t0); o2.start(t0); o.stop(t0 + 0.2); o2.stop(t0 + 0.2);
      });
    } catch { /* audio unavailable */ }
  }

  private loop(now: number) {
    this.raf = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.updateGates(dt);
    if (!this.on()) { this.setHover(null); return; }
    this.run(dt);
    this.render(dt, now);
  }

  private run(dt: number) {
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
    this.x = Math.min(innerWidth - 60, Math.max(60, this.x + this.vx * dt));
    this.y = Math.min(innerHeight - 50, Math.max(60, this.y + this.vy * dt));
    if (this.x <= 60 || this.x >= innerWidth - 60) this.vx = 0;
    if (this.y <= 60 || this.y >= innerHeight - 50) this.vy = 0;

    // Running toward the top/bottom edge scrolls the page like a camera following the dog.
    if (this.y > innerHeight - 150 && this.vy > 80) window.scrollTo({ top: scrollY + this.vy * dt * 1.1, behavior: 'instant' });
    if (this.y < 160 && this.vy < -80) window.scrollTo({ top: scrollY + this.vy * dt * 1.1, behavior: 'instant' });

    if (Math.abs(this.vx) > 25) this.face = Math.sign(this.vx);
    if (sp > 130) {
      this.puffT += dt;
      if (this.puffT > 0.05) {
        this.puffT = 0;
        this.puffs.push({
          x: this.x - this.face * 38, y: this.y + 30, vx: -this.face * 30 + (Math.random() - 0.5) * 30,
          vy: -14 + (Math.random() - 0.5) * 14, t: 0, life: 0.5 + Math.random() * 0.3, r: 3 + Math.random() * 3,
        });
      }
    }
    if (this.mouse || this.mode === 'keys') document.querySelector('.hint')?.classList.add('fade');

    const under = document.elementFromPoint(this.x + this.face * 48, this.y - 18)?.closest(CLICKABLE) as HTMLElement | null;
    this.setHover(under);
  }

  private setHover(el: HTMLElement | null) {
    if (el === this.hover) return;
    this.hover?.classList.remove('car-hover');
    this.hover = el;
    el?.classList.add('car-hover');
  }

  private render(dt: number, now: number) {
    const p = this.p;
    const spN = Math.min(1, Math.hypot(this.vx, this.vy) / MAX_SPEED);
    const moving = spN > 0.06;
    const excited = !!this.hover;
    const barking = now < this.barkUntil;
    this.phase += dt * (7 + spN * 13) * (moving ? 1 : 0);
    this.tailPhase += dt * (excited || barking ? 30 : moving ? 20 : 12);

    const amp = 46 * Math.min(1, spN * 2.4);
    const sin = Math.sin(this.phase);
    p['lnF'].style.transform = `rotate(${sin * amp}deg)`;
    p['lfF'].style.transform = `rotate(${Math.sin(this.phase + 0.6) * amp}deg)`;
    p['lnB'].style.transform = `rotate(${Math.sin(this.phase + Math.PI) * amp}deg)`;
    p['lfB'].style.transform = `rotate(${Math.sin(this.phase + Math.PI + 0.6) * amp}deg)`;

    const hop = -Math.abs(Math.sin(this.phase)) * 7 * spN + Math.sin(now / 380) * 0.8;
    const tilt = Math.max(-14, Math.min(14, (this.vy / MAX_SPEED) * 16)) * this.face - (barking ? 6 : 0);
    this.dogRef.nativeElement.style.transform = `translate(${this.x - 60}px, ${this.y - 76 + hop}px)`;
    this.flipRef.nativeElement.style.transform = `rotate(${tilt + Math.sin(this.phase * 2) * 2 * spN}deg) scaleX(${this.face})`;

    const wag = Math.sin(this.tailPhase) * (excited || barking ? 34 : 24) - spN * 12;
    p['tail'].style.transform = `rotate(${wag}deg)`;
    p['head'].style.transform = `translateY(${Math.sin(this.phase * 2 + 1) * 1.6 * spN - (barking ? 3 : 0)}px) rotate(${barking ? -9 : -spN * 3}deg)`;
    const earBack = -spN * 26 + Math.sin(this.phase * 2) * 7 * spN;
    p['earA'].style.transform = `rotate(${earBack}deg)`;
    p['earB'].style.transform = `rotate(${earBack * 0.9}deg)`;

    // Face: eyes follow the cursor (or the direction of travel), blink now and then.
    let lx = 0, ly = 0;
    const tgt = this.mouse && this.mode === 'mouse' ? this.mouse : null;
    const dx = tgt ? tgt.x - this.x : this.vx, dy = tgt ? tgt.y - this.y : this.vy;
    const dl = Math.hypot(dx, dy);
    if (dl > 8) { lx = (dx / dl) * this.face * 2.1; ly = (dy / dl) * 2.1; }
    for (const s of ['A', 'B']) {
      p['pup' + s].style.transform = `translate(${lx}px, ${ly}px)`;
      p['glint' + s].style.transform = `translate(${lx * 0.6}px, ${ly * 0.6}px)`;
    }
    if (now > this.nextBlink) { this.blinkUntil = now + 130; this.nextBlink = now + 1800 + Math.random() * 3200; }
    const eyeY = barking ? 0.45 : now < this.blinkUntil ? 0.08 : excited ? 1.15 : 1;
    p['eyeA'].style.transform = `scaleY(${eyeY})`;
    p['eyeB'].style.transform = `scaleY(${eyeY})`;

    const open = barking || excited || spN > 0.25;
    p['mouthO'].style.opacity = open ? '1' : '0';
    p['mouthC'].style.opacity = open ? '0' : '1';
    p['tongue'].style.transform = `translateY(${Math.sin(this.tailPhase * 0.5) * 1.5}px) scaleY(${0.9 + Math.sin(this.phase * 2) * 0.1 * spN})`;

    const c = this.fxRef.nativeElement.getContext('2d')!;
    c.clearRect(0, 0, innerWidth, innerHeight);
    if (!this.puffs.length) return;
    this.puffs = this.puffs.filter((q) => (q.t += dt) < q.life);
    for (const q of this.puffs) {
      q.x += q.vx * dt; q.y += q.vy * dt;
      const k = q.t / q.life;
      const r = q.r + k * 10;
      const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, r);
      g.addColorStop(0, `rgba(47,107,255,${0.28 * (1 - k)})`);
      g.addColorStop(1, 'rgba(47,107,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(q.x, q.y, r, 0, Math.PI * 2); c.fill();
    }
  }

  private setHoverNoop() { /* placeholder to keep structure simple */ }

  private updateGates(dt: number) {
    const btns = Array.from(this.gateColRef.nativeElement.querySelectorAll<HTMLElement>('.gate'));
    let current = '';
    for (const g of GATES) {
      const s = document.getElementById(g.id);
      if (s && s.getBoundingClientRect().top <= innerHeight * 0.4) current = g.id;
    }
    let over: HTMLElement | null = null;
    const playing = this.on();
    for (const b of btns) {
      b.classList.toggle('active', b.dataset['id'] === current);
      if (!playing) continue;
      const r = b.getBoundingClientRect();
      if (this.x > r.left - 30 && this.x < r.right + 30 && this.y > r.top - 30 && this.y < r.bottom + 30) over = b;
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

import { AfterViewInit, Component, ElementRef, NgZone, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { scrollToEl } from './scroll';

interface Puff { x: number; y: number; vx: number; vy: number; t: number; life: number; r: number; a: number }

const GATES = [
  { id: 'about', label: 'About', icon: '👤' },
  { id: 'skills', label: 'Skills', icon: '🧩' },
  { id: 'experience', label: 'Experience', icon: '💼' },
  { id: 'projects', label: 'Projects', icon: '🚀' },
  { id: 'contact', label: 'Contact', icon: '✉️' },
];
const CLICKABLE = '.card, .btn, .nav a, .filters button, .side-arrow, .socials a, .scroll-hint, .contact button';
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
          <svg viewBox="0 0 180 180" aria-hidden="true">
            <defs>
              <path id="s-body" d="M96 102 C112 93 146 92 162 100 C177 110 177 138 164 147 C148 156 112 157 96 150 C80 143 79 110 96 102 Z" />
              <path id="s-head" d="M170 46 C196 46 207 64 206 82 C205 101 190 111 170 111 C150 111 135 101 134 82 C133 64 144 46 170 46 Z" />
              <path id="s-earL" d="M144 70 C136 54 134 36 140 20 C150 24 164 38 170 54 Z" />
              <path id="s-earR" d="M170 54 C176 38 190 24 200 20 C206 36 204 54 196 70 Z" />
              <path id="s-tail" d="M90 112 C76 110 64 100 63 88 C57 84 59 74 66 74 C65 65 75 62 80 67 C84 60 95 64 93 73 C99 80 98 96 95 108 Z" />
              <path id="s-legF" d="M145 136 L145 171 C145 181 167 181 167 171 L167 136 Z" />
              <path id="s-legB" d="M92 130 C88 148 90 166 95 173 C100 180 116 180 116 171 L114 138 Z" />
              <clipPath id="c-body"><use href="#s-body" /></clipPath>
              <clipPath id="c-head"><use href="#s-head" /></clipPath>
              <clipPath id="c-tail"><use href="#s-tail" /></clipPath>
              <clipPath id="c-legF"><use href="#s-legF" /></clipPath>
              <clipPath id="c-legB"><use href="#s-legB" /></clipPath>
              <clipPath id="c-mouth"><path d="M161 96 Q170 98 179 96 Q179 108 170 109 Q161 108 161 96 Z" /></clipPath>
              <g id="eye-open-shape">
                <ellipse rx="5.2" ry="6.2" fill="#2B1A12" />
                <circle cx="-1.6" cy="-2.3" r="2" fill="#fff" />
                <circle cx="1.8" cy="2" r="0.9" fill="#fff" />
              </g>
            </defs>
            <g transform="translate(-42 -8)">
              <ellipse cx="130" cy="182" rx="50" ry="5" fill="rgba(15,23,42,.13)" />
              <g class="lfB part" style="transform-origin:117px 131px"><g transform="translate(14 -3)">
                <use href="#s-legB" class="fur-dark" /><ellipse cx="105" cy="176" rx="14" ry="8" class="white-dark" clip-path="url(#c-legB)" /><use href="#s-legB" class="ol" /></g></g>
              <g class="lfF part" style="transform-origin:142px 133px"><g transform="translate(-14 -3)">
                <use href="#s-legF" class="fur-dark" /><rect x="140" y="163" width="32" height="20" class="white-dark" clip-path="url(#c-legF)" /><use href="#s-legF" class="ol" /></g></g>
              <g class="lnB part" style="transform-origin:103px 134px">
                <use href="#s-legB" class="fur" /><ellipse cx="105" cy="176" rx="14" ry="8" class="white" clip-path="url(#c-legB)" />
                <path d="M102 172 v5 M109 172 v5" stroke="#C9B9A2" stroke-width="1.6" stroke-linecap="round" /><use href="#s-legB" class="ol" /></g>
              <g class="lnF part" style="transform-origin:156px 136px">
                <use href="#s-legF" class="fur" /><rect x="140" y="163" width="32" height="20" class="white" clip-path="url(#c-legF)" />
                <path d="M152 173 v5 M159 173 v5" stroke="#C9B9A2" stroke-width="1.6" stroke-linecap="round" /><use href="#s-legF" class="ol" /></g>
              <g class="tail part" style="transform-origin:92px 110px">
                <use href="#s-tail" class="fur" /><g clip-path="url(#c-tail)" class="white"><circle cx="70" cy="72" r="13" /></g><use href="#s-tail" class="ol" /></g>
              <g class="part" style="transform-origin:128px 125px">
                <use href="#s-body" class="fur" />
                <g clip-path="url(#c-body)" class="white"><ellipse cx="128" cy="157" rx="40" ry="11" /><ellipse cx="170" cy="122" rx="22" ry="34" /></g>
                <use href="#s-body" class="ol" /></g>
              <g transform="translate(-4 4) translate(170 112) scale(.84) translate(-170 -112)"><g>
                <path d="M144 100 Q170 116 196 100 L196 109 Q170 125 144 109 Z" fill="#E5484D" stroke="#5A3420" stroke-width="2.5" stroke-linejoin="round" />
                <circle cx="170" cy="124" r="5.5" fill="#FFC93C" stroke="#5A3420" stroke-width="2.2" />
                <circle cx="168.5" cy="122.5" r="1.4" fill="#FFF3C4" />
              </g>
              <g class="head part" style="transform-origin:170px 104px">
                <g class="earA part" style="transform-origin:156px 62px">
                  <use href="#s-earL" class="fur-dark" /><path d="M146 60 C141 48 141 36 143 28 C150 33 158 42 162 52 Z" class="pink" /><use href="#s-earL" class="ol" /></g>
                <g class="earB part" style="transform-origin:184px 62px">
                  <use href="#s-earR" class="fur" /><path d="M178 52 C182 42 190 33 197 28 C199 36 199 48 194 60 Z" class="pink" /><use href="#s-earR" class="ol" /></g>
                <use href="#s-head" class="fur" />
                <path class="white" clip-path="url(#c-head)" d="M165 44 L175 44 L179 72 C193 76 206 90 204 112 L136 112 C134 90 147 76 161 72 Z" />
                <ellipse cx="148" cy="92" rx="6" ry="3.5" fill="#F59A9A" opacity="0.75" />
                <ellipse cx="192" cy="92" rx="6" ry="3.5" fill="#F59A9A" opacity="0.75" />
                <use href="#s-head" class="ol" />
                <use class="eyeA part" href="#eye-open-shape" x="156" y="79" style="transform-origin:156px 79px" />
                <use class="eyeB part" href="#eye-open-shape" x="184" y="79" style="transform-origin:184px 79px" />
                <path class="mouthC" d="M170 93 v2.5 M163 95 Q166.5 100 170 95.5 Q173.5 100 177 95" fill="none" stroke="#5A3420" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
                <g class="mouthO">
                  <path d="M161 96 Q170 98 179 96 Q179 108 170 109 Q161 108 161 96 Z" fill="#7A2E2E" />
                  <g class="tongue part" style="transform-origin:170px 98px"><ellipse cx="170" cy="108" rx="7" ry="5.5" fill="#F48A9B" clip-path="url(#c-mouth)" /><path d="M170 103.5 v4" stroke="#D96A7E" stroke-width="1.2" stroke-linecap="round" clip-path="url(#c-mouth)" /></g>
                  <path d="M161 96 Q170 98 179 96 Q179 108 170 109 Q161 108 161 96 Z" fill="none" stroke="#5A3420" stroke-width="2.2" stroke-linejoin="round" />
                </g>
                <path d="M163.5 87 Q170 84 176.5 87 Q175 93.5 170 94 Q165 93.5 163.5 87 Z" fill="#2B1A12" />
                <ellipse cx="167.5" cy="87.5" rx="2" ry="1" fill="#fff" opacity="0.7" />
              </g></g>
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
  private stepSide = 1;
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
    const names = ['lfB', 'lfF', 'lnB', 'lnF', 'tail', 'head', 'earA', 'earB', 'eyeA', 'eyeB', 'mouthC', 'mouthO', 'tongue'];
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
    this.y = Math.min(innerHeight - 60, Math.max(100, this.y + this.vy * dt));
    if (this.x <= 60 || this.x >= innerWidth - 60) this.vx = 0;
    if (this.y <= 100 || this.y >= innerHeight - 60) this.vy = 0;

    // Running toward the top/bottom edge scrolls the page like a camera following the dog.
    if (this.y > innerHeight - 150 && this.vy > 80) window.scrollTo({ top: scrollY + this.vy * dt * 1.1, behavior: 'instant' });
    if (this.y < 160 && this.vy < -80) window.scrollTo({ top: scrollY + this.vy * dt * 1.1, behavior: 'instant' });

    if (Math.abs(this.vx) > 25) this.face = Math.sign(this.vx);
    if (sp > 130) {
      this.puffT += dt;
      if (this.puffT > 0.17) {
        this.puffT = 0;
        this.stepSide = -this.stepSide;
        const ang = Math.atan2(this.vy, this.vx);
        this.puffs.push({
          x: this.x - this.vx * 0.04 - Math.sin(ang) * 6 * this.stepSide, y: this.y + 48 + Math.cos(ang) * 6 * this.stepSide,
          vx: 0, vy: 0, t: 0, life: 1.6, r: 1, a: ang,
        });
      }
    }    if (this.mouse || this.mode === 'keys') document.querySelector('.hint')?.classList.add('fade');

    const under = document.elementFromPoint(this.x + this.face * 32, this.y - 32)?.closest(CLICKABLE) as HTMLElement | null;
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

    const amp = 36 * Math.min(1, spN * 2.4);
    const sin = Math.sin(this.phase);
    p['lnF'].style.transform = `rotate(${sin * amp}deg)`;
    p['lfF'].style.transform = `rotate(${Math.sin(this.phase + 0.6) * amp}deg)`;
    p['lnB'].style.transform = `rotate(${Math.sin(this.phase + Math.PI) * amp}deg)`;
    p['lfB'].style.transform = `rotate(${Math.sin(this.phase + Math.PI + 0.6) * amp}deg)`;

    const hop = -Math.abs(Math.sin(this.phase)) * 7 * spN + Math.sin(now / 380) * 0.8;
    const tilt = Math.max(-14, Math.min(14, (this.vy / MAX_SPEED) * 16)) * this.face - (barking ? 6 : 0);
    this.dogRef.nativeElement.style.transform = `translate(${this.x - 61}px, ${this.y - 83 + hop}px)`;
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
    if (dl > 8) { lx = (dx / dl) * this.face * 2.4; ly = (dy / dl) * 2.4; }
    if (now > this.nextBlink) { this.blinkUntil = now + 130; this.nextBlink = now + 1800 + Math.random() * 3200; }
    const eyeY = barking ? 0.45 : now < this.blinkUntil ? 0.08 : excited ? 1.15 : 1;
    p['eyeA'].style.transform = `translate(${lx}px, ${ly}px) scaleY(${eyeY})`;
    p['eyeB'].style.transform = `translate(${lx}px, ${ly}px) scaleY(${eyeY})`;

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
      c.save();
      c.translate(q.x, q.y); c.rotate(q.a);
      c.fillStyle = `rgba(90,52,32,${0.38 * (1 - k)})`;
      c.beginPath(); c.ellipse(-1, 0, 3.6, 4.2, 0, 0, Math.PI * 2); c.fill();
      for (const [tx, ty] of [[4.5, -4.2], [6.5, -1.4], [6.5, 1.4], [4.5, 4.2]]) {
        c.beginPath(); c.ellipse(tx, ty, 1.7, 1.9, 0, 0, Math.PI * 2); c.fill();
      }
      c.restore();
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

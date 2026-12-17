import { Directive, ElementRef, HostListener, Input, NgZone, OnDestroy, OnInit, inject } from '@angular/core';

let revealIndex = 0;

/** Fade/slide in when scrolled into view. */
@Directive({ selector: '[appReveal]' })
export class RevealDirective implements OnInit, OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private io?: IntersectionObserver;
  ngOnInit() {
    this.el.classList.add('reveal');
    this.el.style.transitionDelay = (revealIndex++ % 4) * 90 + 'ms';
    this.io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        this.el.classList.add('in');
        this.io?.disconnect();
      }
    }, { threshold: 0.12 });
    this.io.observe(this.el);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}

/** Animated counter. */
@Directive({ selector: '[appCount]' })
export class CountDirective implements OnInit, OnDestroy {
  @Input('appCount') to = 0;
  @Input() suffix = '';
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private io?: IntersectionObserver;
  ngOnInit() {
    this.el.textContent = '0' + this.suffix;
    this.io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      this.io?.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min((t - t0) / 1400, 1);
        this.el.textContent = Math.round(this.to * (1 - Math.pow(1 - p, 3))) + this.suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    this.io.observe(this.el);
  }
  ngOnDestroy() { this.io?.disconnect(); }
}

/** 3D tilt with a cursor spotlight. */
@Directive({ selector: '[appTilt]' })
export class TiltDirective {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  @HostListener('mousemove', ['$event']) move(e: MouseEvent) {
    const r = this.el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    this.el.style.setProperty('--mx', x + 'px');
    this.el.style.setProperty('--my', y + 'px');
    this.el.style.transform = `perspective(800px) rotateX(${(0.5 - y / r.height) * 10}deg) rotateY(${(x / r.width - 0.5) * 10}deg) translateY(-4px)`;
  }
  @HostListener('mouseleave') leave() { this.el.style.transform = ''; }
}

/** Particle network canvas, runs outside Angular's change detection. */
@Directive({ selector: 'canvas[appParticles]' })
export class ParticlesDirective implements OnInit, OnDestroy {
  private cv = inject<ElementRef<HTMLCanvasElement>>(ElementRef).nativeElement;
  private zone = inject(NgZone);
  private raf = 0;
  private mouse = { x: -999, y: -999 };
  private onMove = (e: PointerEvent) => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; };
  private onResize = () => this.init();
  private pts: { x: number; y: number; vx: number; vy: number }[] = [];
  private W = 0;
  private H = 0;

  ngOnInit() {
    this.zone.runOutsideAngular(() => {
      addEventListener('pointermove', this.onMove);
      addEventListener('resize', this.onResize);
      this.init();
      this.loop();
    });
  }
  ngOnDestroy() {
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this.onMove);
    removeEventListener('resize', this.onResize);
  }
  private init() {
    this.W = this.cv.width = innerWidth;
    this.H = this.cv.height = innerHeight;
    const n = Math.min(110, Math.floor((this.W * this.H) / 14000));
    this.pts = Array.from({ length: n }, () => ({
      x: Math.random() * this.W, y: Math.random() * this.H,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
    }));
  }
  private loop = () => {
    const ctx = this.cv.getContext('2d')!, { W, H, pts, mouse } = this;
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140 && d > 0) { p.x += (dx / d) * 1.2; p.y += (dy / d) * 1.2; }
      ctx.fillStyle = 'rgba(47,107,255,.5)';
      ctx.beginPath(); ctx.arc(p.x, p.y, 1.5, 0, 7); ctx.fill();
    }
    for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) {
        ctx.strokeStyle = `rgba(47,107,255,${0.22 * (1 - d / 130)})`;
        ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke();
      }
    }
    this.raf = requestAnimationFrame(this.loop);
  };
}

import { Component, HostListener, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ParticlesDirective } from './effects';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ParticlesDirective],
  template: `
    <canvas id="bg" appParticles></canvas>
    <div class="cursor-glow" [style.left.px]="x()" [style.top.px]="y()"></div>
    <div class="progress" [style.width.%]="progress()"></div>
    <router-outlet />
  `,
})
export class App {
  x = signal(-999);
  y = signal(-999);
  progress = signal(0);

  @HostListener('window:pointermove', ['$event']) move(e: PointerEvent) { this.x.set(e.clientX); this.y.set(e.clientY); }
  @HostListener('window:scroll') scroll() {
    const max = document.body.scrollHeight - innerHeight;
    this.progress.set(max > 0 ? (scrollY / max) * 100 : 0);
  }
}

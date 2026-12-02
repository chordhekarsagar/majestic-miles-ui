import { Component, Input, OnDestroy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

export interface HeroSlide {
  eyebrow: string; title: string; subtitle: string;
  cta: string; link: string[]; query?: Record<string, string>;
  /** Image URL (e.g. Drive via /api/image/:id). Falls back to the gradient when empty. */
  image?: string; gradient: string;
}

@Component({
  selector: 'app-hero-slider',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero" (mouseenter)="paused = true" (mouseleave)="paused = false">
      <div class="slide" *ngFor="let s of slides; let i = index" [class.on]="i === idx()"
           [style.background]="bg(s)">
        <div class="shade"></div>
        <div class="container copy">
          <p class="eyebrow">{{ s.eyebrow }}</p>
          <h1>{{ s.title }}</h1>
          <p class="sub">{{ s.subtitle }}</p>
          <a class="btn btn-accent" [routerLink]="s.link" [queryParams]="s.query">{{ s.cta }}</a>
        </div>
      </div>
      <div class="ctrl container" *ngIf="slides.length > 1">
        <div class="dots">
          <button *ngFor="let s of slides; let i = index" [class.on]="i === idx()" (click)="go(i)"
                  [attr.aria-label]="'Slide ' + (i + 1)"></button>
        </div>
        <div class="arrows">
          <button (click)="go(idx() - 1)" aria-label="Previous">‹</button>
          <button (click)="go(idx() + 1)" aria-label="Next">›</button>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .hero { position: relative; height: clamp(380px, 62vh, 560px); overflow: hidden; background: var(--ink); }
    .slide { position: absolute; inset: 0; opacity: 0; transition: opacity .7s; background-size: cover !important;
      background-position: center !important; display: flex; align-items: flex-end; }
    .slide.on { opacity: 1; z-index: 1; }
    .shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(0,0,0,.65), rgba(0,0,0,.05) 70%); }
    .copy { position: relative; color: #fff; padding-bottom: 76px; width: 100%; }
    .eyebrow { color: var(--marigold); margin-bottom: 8px; }
    h1 { color: #fff; max-width: 720px; margin-bottom: 8px; }
    .sub { font-size: 1.1rem; color: #e8eeea; max-width: 520px; margin-bottom: 20px; }
    .ctrl { position: absolute; left: 0; right: 0; bottom: 24px; z-index: 2; display: flex;
      justify-content: space-between; align-items: center; margin: 0 auto; }
    .dots { display: flex; gap: 8px; }
    .dots button { width: 9px; height: 9px; border-radius: 50%; border: 0; background: rgba(255,255,255,.5); padding: 0; cursor: pointer; }
    .dots button.on { background: var(--marigold); width: 26px; border-radius: 6px; }
    .arrows { display: flex; gap: 10px; }
    .arrows button { width: 40px; height: 40px; border-radius: 50%; border: 0; background: rgba(0,0,0,.45);
      color: #fff; font-size: 1.4rem; cursor: pointer; line-height: 1; }
    .arrows button:hover { background: rgba(0,0,0,.7); }
  `]
})
export class HeroSliderComponent implements OnInit, OnDestroy {
  @Input() slides: HeroSlide[] = [];
  idx = signal(0);
  paused = false;
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.timer = setInterval(() => { if (!this.paused) this.go(this.idx() + 1); }, 6000);
  }
  ngOnDestroy() { clearInterval(this.timer); }

  go(i: number) {
    const n = this.slides.length;
    this.idx.set(((i % n) + n) % n);
  }
  bg(s: HeroSlide) { return s.image ? `url("${s.image}") center/cover, ${s.gradient}` : s.gradient; }
}

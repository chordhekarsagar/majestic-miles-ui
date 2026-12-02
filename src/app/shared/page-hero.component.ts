import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

export interface Crumb { label: string; link?: string[]; }

/** Full-width banner with breadcrumbs, used by the content pages. */
@Component({
  selector: 'app-page-hero',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="hero" [style.background]="bg">
      <div class="shade"></div>
      <div class="container copy">
        <nav class="crumbs">
          <ng-container *ngFor="let c of crumbs; let last = last">
            <a *ngIf="c.link && !last" [routerLink]="c.link">{{ c.label }}</a><span *ngIf="!c.link || last">{{ c.label }}</span>
            <ng-container *ngIf="!last"> / </ng-container>
          </ng-container>
        </nav>
        <p class="eyebrow" *ngIf="eyebrow">{{ eyebrow }}</p>
        <h1>{{ title }}</h1>
        <p class="sub" *ngIf="subtitle">{{ subtitle }}</p>
      </div>
    </section>
  `,
  styles: [`
    .hero { position: relative; min-height: 300px; display: flex; align-items: flex-end;
      background-size: cover !important; background-position: center !important; }
    .shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(0,0,0,.68), rgba(0,0,0,.12)); }
    .copy { position: relative; color: #fff; width: 100%; padding-top: 80px; padding-bottom: 34px; }
    h1 { color: #fff; margin-bottom: 6px; max-width: 820px; }
    .eyebrow { color: var(--marigold); margin-bottom: 6px; }
    .sub { color: #e8eeea; font-size: 1.05rem; margin: 0; max-width: 620px; }
    .crumbs { font-size: .88rem; margin-bottom: 14px; }
    .crumbs a { color: #fff; text-decoration: underline; }
  `]
})
export class PageHeroComponent {
  @Input() title = '';
  @Input() eyebrow = '';
  @Input() subtitle = '';
  @Input() crumbs: Crumb[] = [];
  @Input() image: string | null = null;
  @Input() gradient = 'linear-gradient(135deg,#1c2321,#2d4ea8)';
  get bg() { return this.image ? `url("${this.image}") center/cover, ${this.gradient}` : this.gradient; }
}

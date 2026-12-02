import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Trip } from '../core/models';
import { imageUrl } from './media';

/** Photo-first trip card: image, location, title and starting price. */
@Component({
  selector: 'app-trip-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <a class="tcard" [class.plain]="plain" [routerLink]="['/tours', trip.slug]">
      <div class="photo">
        <img [src]="cover" [alt]="trip.title" loading="lazy">
        <ng-container *ngIf="!plain">
          <span class="chip">{{ trip.duration_label || trip.duration_days + ' Days' }}</span>
          <span class="chip feat" *ngIf="trip.is_featured">⭐ Featured</span>
        </ng-container>
      </div>
      <div class="info">
        <p class="loc" *ngIf="trip.location"><ng-container *ngIf="!plain">📍 </ng-container>{{ trip.location }}</p>
        <h3>{{ trip.title }}</h3>
        <p class="price" *ngIf="trip.price > 0; else onreq"><small *ngIf="!plain">Starting from</small> <strong>₹{{ trip.price | number:'1.0-0' }}</strong></p>
        <ng-template #onreq><p class="price"><small>Price on request</small></p></ng-template>
      </div>
    </a>
  `,
  styles: [`
    .tcard { display: block; color: var(--ink); height: 100%; transition: transform .18s; }
    .tcard:hover { transform: translateY(-4px); }
    .photo { position: relative; aspect-ratio: 4/3; border-radius: 16px; overflow: hidden; background: var(--line); }
    .photo img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s; }
    .tcard:hover img { transform: scale(1.05); }
    .chip { position: absolute; left: 12px; bottom: 12px; background: rgba(255,255,255,.95);
      font-size: .75rem; font-weight: 600; padding: 4px 11px; border-radius: 999px; }
    .chip.feat { left: auto; right: 12px; top: 12px; bottom: auto; background: var(--marigold); }
    .info { padding: 12px 2px 0; }
    .loc { font-size: .82rem; color: var(--slate); margin: 0 0 2px; }
    h3 { font-size: 1.08rem; margin: 0 0 6px; }
    .price { margin: 0; } .price small { color: var(--slate); font-size: .78rem; }
    .price strong { font-family: var(--display); font-size: 1.15rem; }
    .plain .info { padding-top: 18px; }
    .plain .loc { font-size: .95rem; margin-bottom: 4px; }
  `]
})
export class TripCardComponent {
  @Input({ required: true }) trip!: Trip;
  /** Minimal listing style: photo, location, title, price. */
  @Input() plain = false;

  get cover(): string {
    return imageUrl(this.trip.cover_image) ||
      'data:image/svg+xml;utf8,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4169e1"/><stop offset="1" stop-color="#1c2321"/></linearGradient></defs><rect width="800" height="600" fill="url(#g)"/><text x="50%" y="55%" font-size="110" text-anchor="middle">🏔️</text></svg>');
  }
}

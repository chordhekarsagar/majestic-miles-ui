import { Component, HostListener, Input, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MediaItem } from '../core/models';

/** Hero mosaic (1 large + 2 small) with a full-screen lightbox. */
@Component({
  selector: 'app-trip-gallery',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mosaic" *ngIf="items.length; else empty" [class.single]="items.length === 1">
      <button class="big" (click)="show(0)"><img [src]="items[0].url" [alt]="items[0].name"></button>
      <button class="sm" *ngFor="let m of items.slice(1, 3); let i = index" (click)="show(i + 1)">
        <img [src]="m.thumb" [alt]="m.name" loading="lazy">
      </button>
      <button class="all" (click)="show(0)">📷 Photo gallery ({{ items.length }})</button>
    </div>
    <ng-template #empty>
      <div class="ph">📷 Photos coming soon</div>
    </ng-template>

    <div class="lb" *ngIf="open() !== null" (click)="close()">
      <button class="x" (click)="close()" aria-label="Close">✕</button>
      <button class="nav l" (click)="step(-1, $event)" aria-label="Previous">‹</button>
      <img [src]="items[open()!].url" [alt]="items[open()!].name" (click)="$event.stopPropagation()">
      <button class="nav r" (click)="step(1, $event)" aria-label="Next">›</button>
      <span class="cnt">{{ open()! + 1 }} / {{ items.length }}</span>
    </div>
  `,
  styles: [`
    .mosaic { position: relative; display: grid; grid-template-columns: 2fr 1fr 1fr; grid-template-rows: 1fr 1fr;
      gap: 12px; height: clamp(260px, 42vw, 440px); }
    .mosaic.single { grid-template-columns: 1fr; }
    .mosaic button { padding: 0; border: 0; border-radius: 16px; overflow: hidden; cursor: pointer; background: var(--line); }
    .big { grid-row: 1 / 3; }
    .mosaic img { width: 100%; height: 100%; object-fit: cover; transition: transform .35s; }
    .mosaic button:hover img { transform: scale(1.04); }
    .mosaic .all { position: absolute; right: 14px; bottom: 14px; background: #fff; border-radius: 999px;
      padding: 9px 18px; font: inherit; font-weight: 600; font-size: .85rem; box-shadow: var(--shadow); }
    @media (max-width: 640px) { .mosaic { grid-template-columns: 1fr; grid-template-rows: 1fr; }
      .sm { display: none; } .big { grid-row: auto; } }
    .ph { height: 220px; border: 1.5px dashed var(--line); border-radius: 16px; display: grid;
      place-items: center; color: var(--slate); }
    .lb { position: fixed; inset: 0; z-index: 200; background: rgba(0,0,0,.92); display: grid; place-items: center; }
    .lb img { max-width: 90vw; max-height: 86vh; border-radius: 10px; }
    .lb button { position: absolute; background: rgba(255,255,255,.15); color: #fff; border: 0; cursor: pointer;
      width: 44px; height: 44px; border-radius: 50%; font-size: 1.5rem; }
    .lb .x { top: 18px; right: 18px; } .lb .l { left: 18px; } .lb .r { right: 18px; }
    .lb .cnt { position: absolute; bottom: 18px; color: #fff; font-size: .85rem; }
  `]
})
export class TripGalleryComponent {
  @Input() items: MediaItem[] = [];
  open = signal<number | null>(null);

  show(i: number) { this.open.set(i); }
  close() { this.open.set(null); }
  step(d: number, e: Event) {
    e.stopPropagation();
    const n = this.items.length;
    this.open.set((((this.open() ?? 0) + d) % n + n) % n);
  }
  @HostListener('document:keydown', ['$event']) key(e: KeyboardEvent) {
    if (this.open() === null) return;
    if (e.key === 'Escape') this.close();
    if (e.key === 'ArrowRight') this.step(1, e);
    if (e.key === 'ArrowLeft') this.step(-1, e);
  }
}

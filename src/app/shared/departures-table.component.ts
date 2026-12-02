import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Departure } from '../core/models';
import { imageUrl } from './media';

interface Group { label: string; rows: Departure[]; }

/** Departure list: date & duration · trip + thumbnail · availability · price · CTA. */
@Component({
  selector: 'app-departures-table',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div *ngFor="let g of groups()" class="month">
      <h3 *ngIf="grouped">{{ g.label }}</h3>
      <div class="table">
        <div class="row head">
          <span>Date &amp; duration</span><span>Trip &amp; location</span><span>Availability</span><span>Price</span><span></span>
        </div>
        <div class="row" *ngFor="let d of g.rows">
          <div class="when">
            <strong>{{ dateLabel(d) }}</strong>
            <small>{{ d.trips?.duration_label || (d.trips?.duration_days + ' Days') }}<ng-container *ngIf="d.start_time"> · {{ time(d.start_time) }}</ng-container></small>
          </div>
          <a class="trip" [routerLink]="['/tours', d.trips?.slug]">
            <img [src]="thumb(d)" [alt]="d.trips?.title" loading="lazy">
            <span><strong>{{ d.trips?.title }}</strong><small *ngIf="d.trips?.location">{{ d.trips?.location }}</small></span>
          </a>
          <span class="avail" [ngClass]="d.availability">
            {{ d.availability === 'sold_out' ? 'Sold out' : d.availability === 'filling_fast' ? '🔥 ' + d.seats_left + ' seats left' : 'Available' }}
          </span>
          <span class="price">
            <ng-container *ngIf="(d.price_override ?? d.trips?.price) as p; else onreq"><small>₹</small>{{ p | number:'1.0-0' }}</ng-container>
            <ng-template #onreq><small class="onreq">On request</small></ng-template>
          </span>
          <a class="link" [routerLink]="['/tours', d.trips?.slug]" [queryParams]="{ departure: d.id }" fragment="book">View details</a>
        </div>
      </div>
    </div>
    <p class="empty muted" *ngIf="!groups().length">No upcoming departures right now — please check back soon or message us on WhatsApp.</p>
  `,
  styles: [`
    .month h3 { margin: 28px 0 8px; font-size: 1.3rem; }
    .table { width: 100%; }
    .row { display: grid; grid-template-columns: 1.1fr 2.6fr 1.1fr .8fr .9fr; gap: 14px;
      align-items: center; padding: 14px 8px; border-bottom: 1px solid var(--line); }
    .row.head { font-size: .72rem; font-weight: 700; text-transform: uppercase;
      letter-spacing: .06em; color: var(--ink); padding-top: 8px; padding-bottom: 8px; }
    .when strong, .trip strong { display: block; font-weight: 600; }
    small { display: block; color: var(--slate); font-size: .84rem; }
    .trip { display: flex; align-items: center; gap: 14px; color: var(--ink); }
    .trip img { width: 72px; height: 72px; border-radius: 10px; object-fit: cover; flex-shrink: 0; background: var(--line); }
    .avail { font-weight: 500; font-size: .92rem; }
    .avail.filling_fast { color: #c2570c; font-weight: 600; }
    .avail.sold_out { color: #b3372f; }
    .price { font-weight: 700; font-size: 1.05rem; }
    .price .onreq { font-weight: 500; }
    .price small { display: inline; color: inherit; font-size: inherit; margin-right: 2px; }
    .link { color: var(--pine-deep); font-weight: 700; text-decoration: underline; text-underline-offset: 3px;
      text-transform: uppercase; font-size: .8rem; letter-spacing: .03em; }
    .empty { padding: 28px 0; }
    @media (max-width: 760px) {
      .row.head { display: none; }
      .row { grid-template-columns: 1fr auto; grid-template-areas: "trip trip" "when price" "avail link"; gap: 8px 12px; padding: 16px 4px; }
      .trip { grid-area: trip; } .when { grid-area: when; } .price { grid-area: price; text-align: right; }
      .avail { grid-area: avail; } .link { grid-area: link; text-align: right; }
    }
  `]
})
export class DeparturesTableComponent {
  private rows = signal<Departure[]>([]);
  @Input() grouped = false;
  @Input() set departures(v: Departure[] | null) { this.rows.set(v || []); }

  groups = computed<Group[]>(() => {
    const rows = this.rows();
    if (!this.grouped) return rows.length ? [{ label: '', rows }] : [];
    const map = new Map<string, Group>();
    for (const d of rows) {
      const dt = new Date(d.start_date + 'T00:00:00');
      const key = dt.getFullYear() + '-' + dt.getMonth();
      if (!map.has(key)) map.set(key, { label: dt.toLocaleString('en-IN', { month: 'long', year: 'numeric' }), rows: [] });
      map.get(key)!.rows.push(d);
    }
    return [...map.values()];
  });

  dateLabel(d: Departure): string {
    const fmt = (s: string, y = false) => new Date(s + 'T00:00:00')
      .toLocaleDateString('en-IN', { day: '2-digit', month: 'short', ...(y ? { year: 'numeric' } : {}) });
    return d.end_date && d.end_date !== d.start_date
      ? `${new Date(d.start_date + 'T00:00:00').getDate().toString().padStart(2, '0')} – ${fmt(d.end_date)}`
      : fmt(d.start_date);
  }

  time(t: string): string {
    const [h, m] = t.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
  }

  thumb(d: Departure): string {
    return imageUrl(d.trips?.cover_image) ||
      'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><rect width="80" height="80" fill="#dbe3fb"/><text x="50%" y="58%" font-size="34" text-anchor="middle">🏔️</text></svg>');
  }
}

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Collection, Departure } from '../../core/models';
import { TripCardComponent } from '../../shared/trip-card.component';
import { DeparturesTableComponent } from '../../shared/departures-table.component';
import { imageUrl } from '../../shared/media';

const PAGE_SIZE = 9;

@Component({
  selector: 'app-collection-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, TripCardComponent, DeparturesTableComponent],
  template: `
    <ng-container *ngIf="collection() as c">
      <!-- Photo hero -->
      <section class="hero" [style.background]="heroBg()">
        <div class="shade"></div>
        <div class="container copy">
          <nav class="crumbs"><a routerLink="/">Home</a> / <a routerLink="/collections">Collections</a> / {{ c.name }}</nav>
          <h1>{{ c.name }}</h1>
        </div>
      </section>

      <!-- Trips -->
      <section class="container sec" id="trips">
        <p class="kicker">Explore</p>
        <h2>Our trips</h2>
        <p class="count">{{ total() }} {{ total() === 1 ? 'trip' : 'trips' }} available</p>

        <div class="trips">
          <app-trip-card *ngFor="let t of visible()" [trip]="t" [plain]="true" />
        </div>
        <p *ngIf="!total()" class="muted">No trips in this collection yet — check back soon.</p>

        <nav class="pager" *ngIf="pages().length > 1" aria-label="Pages">
          <button *ngFor="let n of pages()" [class.on]="n === page()" (click)="go(n)"
                  [attr.aria-current]="n === page() ? 'page' : null">{{ n }}</button>
          <button *ngIf="page() < pages().length" (click)="go(page() + 1)">Next</button>
        </nav>
      </section>

      <!-- Departures -->
      <section class="container sec" *ngIf="departures().length">
        <p class="kicker">Explore</p>
        <h2>Our departures</h2>
        <p class="count">{{ departures().length }} departures available</p>
        <app-departures-table [departures]="departures()" [grouped]="true" />
      </section>
    </ng-container>
  `,
  styles: [`
    .hero { position: relative; min-height: clamp(320px, 48vw, 600px); display: flex; align-items: flex-end;
      background-size: cover !important; background-position: center !important; }
    .shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(0,0,0,.65), rgba(0,0,0,.2)); }
    .copy { position: relative; color: #fff; width: 100%; padding-top: 80px; padding-bottom: clamp(36px, 8vw, 110px); }
    .copy h1 { color: #fff; margin: 0; max-width: 820px; }
    .crumbs { font-size: .95rem; margin-bottom: 16px; font-weight: 500; }
    .crumbs a { color: #fff; text-decoration: underline; }
    .sec { padding-top: 72px; scroll-margin-top: 68px; }
    .kicker { font-size: .75rem; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; margin: 0 0 6px; }
    h2 { font-size: 1.9rem; margin: 0 0 28px; }
    .count { color: var(--slate); font-size: .9rem; margin: 0 0 24px; padding-bottom: 14px; border-bottom: 1px solid var(--line); }
    .trips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 52px 32px; }
    @media (max-width: 900px) { .trips { grid-template-columns: repeat(2, 1fr); gap: 36px 20px; } }
    @media (max-width: 580px) { .trips { grid-template-columns: 1fr; } }
    .pager { display: flex; justify-content: center; gap: 8px; margin-top: 40px; }
    .pager button { min-width: 42px; height: 42px; padding: 0 14px; border: 1px solid var(--line); border-radius: 8px;
      background: #fff; font: inherit; font-weight: 600; cursor: pointer; }
    .pager button.on { background: var(--pine); border-color: var(--pine); color: #fff; }
  `]
})
export class CollectionDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  collection = signal<Collection | null>(null);
  departures = signal<Departure[]>([]);
  page = signal(1);

  total = computed(() => this.collection()?.trips?.length ?? 0);
  pages = computed(() => Array.from({ length: Math.ceil(this.total() / PAGE_SIZE) }, (_, i) => i + 1));
  visible = computed(() =>
    (this.collection()?.trips ?? []).slice((this.page() - 1) * PAGE_SIZE, this.page() * PAGE_SIZE));

  heroBg = computed(() => {
    const c = this.collection();
    const img = imageUrl(c?.cover_image || c?.trips?.find(t => t.cover_image)?.cover_image);
    const grad = 'linear-gradient(135deg,#1c2321,#2d4ea8)';
    return img ? `url("${img}") center/cover, ${grad}` : grad;
  });

  go(n: number) {
    this.page.set(n);
    document.getElementById('trips')?.scrollIntoView({ behavior: 'smooth' });
  }

  ngOnInit() {
    this.route.paramMap.subscribe(p => {
      const slug = p.get('slug')!;
      this.page.set(1);
      this.api.getCollection(slug).subscribe(c => this.collection.set(c));
      this.api.getDepartures({ collection: slug, limit: 200 })
        .subscribe({ next: d => this.departures.set(d), error: () => this.departures.set([]) });
    });
  }
}

import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Collection, Departure } from '../../core/models';
import { TripCardComponent } from '../../shared/trip-card.component';
import { DeparturesTableComponent } from '../../shared/departures-table.component';
import { imageUrl } from '../../shared/media';

@Component({
  selector: 'app-collection-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TripCardComponent, DeparturesTableComponent],
  template: `
    <ng-container *ngIf="collection() as c">
      <!-- Photo hero -->
      <section class="hero" [style.background]="heroBg()">
        <div class="shade"></div>
        <div class="container copy">
          <nav class="crumbs"><a routerLink="/">Home</a> / <a routerLink="/collections">Collections</a> / {{ c.name }}</nav>
          <h1>{{ c.name }}</h1>
          <p *ngIf="c.tagline">{{ c.tagline }}</p>
        </div>
      </section>

      <section class="container intro" *ngIf="c.description">
        <p class="eyebrow">{{ c.name }}</p>
        <p class="desc">{{ c.description }}</p>
      </section>

      <!-- Departures -->
      <section class="container sec" *ngIf="departures().length">
        <p class="eyebrow">Explore</p>
        <h2>Our departures</h2>
        <p class="muted count">{{ departures().length }} departures available</p>
        <app-departures-table [departures]="departures()" [grouped]="true" />
      </section>

      <!-- All trips -->
      <section class="container sec">
        <div class="toolbar">
          <div><p class="eyebrow">All trips</p><h2>{{ sorted().length }} {{ sorted().length === 1 ? 'trip' : 'trips' }} in this collection</h2></div>
          <label class="sort">Sort by
            <select [(ngModel)]="sort" name="sort" (ngModelChange)="sortSignal.set($event)">
              <option value="newest">Newest first</option>
              <option value="price_asc">Lowest price</option>
              <option value="price_desc">Highest price</option>
              <option value="duration">Shortest first</option>
            </select>
          </label>
        </div>
        <div class="grid grid-3">
          <app-trip-card *ngFor="let t of sorted()" [trip]="t" />
        </div>
        <p *ngIf="!sorted().length" class="muted">No trips in this collection yet — check back soon.</p>
      </section>
    </ng-container>
  `,
  styles: [`
    .hero { position: relative; min-height: 340px; display: flex; align-items: flex-end;
      background-size: cover !important; background-position: center !important; }
    .shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(0,0,0,.7), rgba(0,0,0,.15)); }
    .copy { position: relative; color: #fff; padding-bottom: 36px; padding-top: 80px; width: 100%; }
    .copy h1 { color: #fff; margin-bottom: 6px; max-width: 800px; }
    .copy p { color: #e8eeea; margin: 0; font-size: 1.05rem; }
    .crumbs { font-size: .88rem; margin-bottom: 14px; }
    .crumbs a { color: #fff; text-decoration: underline; }
    .intro { max-width: 800px; padding: 48px 20px 0; }
    .intro .desc { font-size: 1.08rem; line-height: 1.75; }
    .sec { padding-top: 56px; }
    .count { margin: 0 0 6px; padding-bottom: 14px; border-bottom: 1px solid var(--line); }
    .toolbar { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 22px; flex-wrap: wrap; gap: 12px; }
    .toolbar h2 { margin: 0; font-size: 1.5rem; }
    .sort { display: flex; align-items: center; gap: 10px; font-weight: 500; margin: 0; }
    .sort select { width: auto; margin: 0; }
  `]
})
export class CollectionDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  collection = signal<Collection | null>(null);
  departures = signal<Departure[]>([]);
  sort = 'newest';
  sortSignal = signal('newest');

  sorted = computed(() => {
    const trips = [...(this.collection()?.trips ?? [])];
    switch (this.sortSignal()) {
      case 'price_asc':  return trips.sort((a, b) => a.price - b.price);
      case 'price_desc': return trips.sort((a, b) => b.price - a.price);
      case 'duration':   return trips.sort((a, b) => a.duration_days - b.duration_days);
      default:           return trips;
    }
  });

  heroBg = computed(() => {
    const c = this.collection();
    const img = imageUrl(c?.cover_image || c?.trips?.find(t => t.cover_image)?.cover_image);
    const grad = 'linear-gradient(135deg,#1c2321,#2d4ea8)';
    return img ? `url("${img}") center/cover, ${grad}` : grad;
  });

  ngOnInit() {
    this.route.paramMap.subscribe(p => {
      const slug = p.get('slug')!;
      this.api.getCollection(slug).subscribe(c => this.collection.set(c));
      this.api.getDepartures({ collection: slug, limit: 200 })
        .subscribe({ next: d => this.departures.set(d), error: () => this.departures.set([]) });
    });
  }
}

import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Trip, Collection, BlogPost, Departure } from '../../core/models';
import { TripCardComponent } from '../../shared/trip-card.component';
import { DeparturesTableComponent } from '../../shared/departures-table.component';
import { HeroSliderComponent, HeroSlide } from '../../shared/hero-slider.component';
import { imageUrl, whatsappLink } from '../../shared/media';

interface Row { c: Collection; trips: Trip[]; }
interface CollCard { c: Collection; count: number; from: number; image: string | null; }

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink, TripCardComponent, DeparturesTableComponent, HeroSliderComponent],
  template: `
    <app-hero-slider [slides]="slides" />

    <!-- Upcoming departures -->
    <section class="section container center">
      <p class="eyebrow">Your weekend deserves better plans</p>
      <h2>Upcoming departures</h2>
      <div class="left"><app-departures-table [departures]="departures()" /></div>
      <a routerLink="/departures" class="btn btn-primary more">Explore all departures</a>
    </section>

    <!-- Collections carousel -->
    <section class="band" *ngIf="cards().length">
      <div class="container">
        <div class="band-head">
          <div><p class="eyebrow gold">Browse by mood</p><h2>Trip collections</h2>
            <a class="wa" [href]="wa" target="_blank" rel="noopener">💬 Plan with us on WhatsApp</a></div>
          <div class="arrows">
            <button (click)="scroll(-1)" aria-label="Previous">‹</button>
            <button (click)="scroll(1)" aria-label="Next">›</button>
          </div>
        </div>
        <div class="rail" #rail>
          <a *ngFor="let k of cards()" class="ccard" [routerLink]="['/collections', k.c.slug]"
             [style.background]="k.image ? 'url(' + k.image + ') center/cover' : gradient(k.c.slug)">
            <span class="shade"></span>
            <span class="txt"><strong>{{ k.c.name }}</strong><small>{{ k.count }} {{ k.count === 1 ? 'tour' : 'tours' }}<ng-container *ngIf="k.from > 0"> · from ₹{{ k.from | number:'1.0-0' }}</ng-container></small></span>
            <span class="go">↗</span>
          </a>
        </div>
      </div>
    </section>

    <!-- Trip rows per collection -->
    <section class="section container" *ngFor="let r of rows()">
      <div class="row-head">
        <div><p class="eyebrow">{{ r.c.tagline }}</p><h2>{{ r.c.name }}</h2></div>
        <a [routerLink]="['/collections', r.c.slug]" class="btn btn-ghost">View all →</a>
      </div>
      <div class="grid grid-4">
        <app-trip-card *ngFor="let t of r.trips" [trip]="t" />
      </div>
    </section>

    <!-- Featured -->
    <section class="section container" *ngIf="featured().length">
      <p class="eyebrow">Handpicked</p>
      <h2>Featured trips</h2>
      <div class="grid grid-3" style="margin-top: 24px">
        <app-trip-card *ngFor="let t of featured()" [trip]="t" />
      </div>
    </section>

    <!-- Why us -->
    <section class="section container">
      <p class="eyebrow">Why travel with us</p>
      <h2>More than just a destination</h2>
      <div class="grid grid-3" style="margin-top: 24px">
        <div class="card pad"><h3>🗺️ Curated itineraries</h3>
          <p class="muted">Every route is designed for maximum experience, not just sightseeing checklists.</p></div>
        <div class="card pad"><h3>🛡️ Safe group travel</h3>
          <p class="muted">Verified trip leaders, small groups, and a community that looks out for each other.</p></div>
        <div class="card pad"><h3>💸 Budget friendly</h3>
          <p class="muted">Travel more, spend less — without compromising on the moments that matter.</p></div>
      </div>
    </section>

    <section class="section container" *ngIf="blogs().length">
      <p class="eyebrow">Travel guides</p>
      <h2>Before you pack</h2>
      <div class="grid grid-3" style="margin-top: 24px">
        <a *ngFor="let b of blogs()" [routerLink]="['/blog', b.slug]" class="card pad blog">
          <h3>{{ b.title }}</h3>
          <p class="muted">{{ b.excerpt }}</p>
          <span class="go-link">Read more →</span>
        </a>
      </div>
    </section>
  `,
  styles: [`
    .center { text-align: center; }
    .left { text-align: left; margin-top: 20px; }
    .more { margin-top: 28px; }
    .band { background: var(--ink); color: #fff; padding: 56px 0; }
    .band h2 { color: #fff; margin-bottom: 6px; }
    .eyebrow.gold { color: var(--marigold); }
    .band-head { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 26px; gap: 16px; }
    .wa { color: #cfd8d3; font-size: .9rem; text-decoration: underline; }
    .arrows { display: flex; gap: 10px; }
    .arrows button { width: 42px; height: 42px; border-radius: 50%; border: 1px solid #4b5a54;
      background: transparent; color: #fff; font-size: 1.4rem; cursor: pointer; }
    .arrows button:hover { background: var(--marigold); color: var(--ink); border-color: var(--marigold); }
    .rail { display: flex; gap: 16px; overflow-x: auto; scroll-snap-type: x mandatory; padding-bottom: 8px; scrollbar-width: none; }
    .rail::-webkit-scrollbar { display: none; }
    .ccard { position: relative; flex: 0 0 210px; height: 290px; border-radius: 18px; overflow: hidden;
      scroll-snap-align: start; color: #fff; display: flex; align-items: flex-end; padding: 16px;
      transition: transform .2s; }
    .ccard:hover { transform: translateY(-5px); }
    .shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(0,0,0,.72), transparent 60%); }
    .txt { position: relative; display: flex; flex-direction: column; gap: 2px; padding-right: 34px; }
    .txt strong { font-family: var(--display); font-size: 1.1rem; line-height: 1.2; }
    .txt small { font-size: .78rem; opacity: .85; }
    .go { position: absolute; right: 14px; bottom: 16px; width: 32px; height: 32px; border-radius: 50%;
      border: 1.5px solid #fff; display: grid; place-items: center; }
    .blog { padding: 26px; display: block; color: var(--ink); }
    .blog:hover { box-shadow: var(--shadow); }
    .go-link { color: var(--pine); font-weight: 600; font-size: .9rem; }
    .row-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 12px; margin-bottom: 22px; flex-wrap: wrap; }
    .row-head h2 { margin: 0; }
    .grid-4 { grid-template-columns: repeat(4, 1fr); }
    @media (max-width: 960px) { .grid-4 { grid-template-columns: repeat(2, 1fr); } }
    @media (max-width: 560px) { .grid-4 { grid-template-columns: 1fr; } }
    .pad { padding: 26px; }
  `]
})
export class HomeComponent implements OnInit {
  private api = inject(ApiService);
  featured = signal<Trip[]>([]);
  cards = signal<CollCard[]>([]);
  rows = signal<Row[]>([]);
  blogs = signal<BlogPost[]>([]);
  departures = signal<Departure[]>([]);
  wa = whatsappLink();

  /** Sample campaign slides — swap `image` for Drive photos once the hero folder is ready. */
  slides: HeroSlide[] = [
    { eyebrow: 'Group trips · Treks · Getaways', title: 'Chalo, kuch majestic karte hain',
      subtitle: 'Travel with strangers, return with friends. Fixed departures planned end to end.',
      cta: 'See upcoming departures', link: ['/departures'],
      gradient: 'linear-gradient(135deg,#1c2321 0%,#2d4ea8 100%)' },
    { eyebrow: 'Weekend getaways', title: 'Your weekend deserves better plans',
      subtitle: 'Beaches, forts and campfires within driving distance of Mumbai & Pune.',
      cta: 'Explore getaways', link: ['/collections', 'weekend-getaways'],
      gradient: 'linear-gradient(135deg,#f08a24 0%,#a8325e 100%)' },
    { eyebrow: 'Monsoon treks', title: 'Mist, waterfalls & Sahyadri trails',
      subtitle: 'Led by certified trek leaders. Pack your poncho, we handle the rest.',
      cta: 'Find a trek', link: ['/collections', 'monsoon-treks'],
      gradient: 'linear-gradient(135deg,#0f5132 0%,#2d8a6e 100%)' },
    { eyebrow: 'Backpacking & beyond', title: 'Long routes. Short on budget.',
      subtitle: 'Gokarna, Hampi, Spiti and international circuits for solo travellers.',
      cta: 'Start backpacking', link: ['/collections', 'backpacking'],
      gradient: 'linear-gradient(135deg,#4169e1 0%,#7b3fbf 100%)' }
  ];

  private gradients = [
    'linear-gradient(160deg,#4169e1,#1c2321)', 'linear-gradient(160deg,#f08a24,#7a2d1a)',
    'linear-gradient(160deg,#2d8a6e,#0b2b21)', 'linear-gradient(160deg,#a8325e,#2a1030)',
    'linear-gradient(160deg,#ffb238,#a35c00)', 'linear-gradient(160deg,#7b3fbf,#1c1240)'
  ];
  gradient(slug: string) {
    let h = 0; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return this.gradients[h % this.gradients.length];
  }

  ngOnInit() {
    this.api.getDepartures({ limit: 6 }).subscribe({ next: d => this.departures.set(d), error: () => {} });
    this.api.getTrips().subscribe(trips => {
      this.featured.set(trips.filter(t => t.is_featured).slice(0, 6));
      this.api.getCollections().subscribe(cols => {
        this.rows.set(cols.map(c => ({ c, trips: trips.filter(t => t.collection_id === c.id).slice(0, 4) }))
          .filter(r => r.trips.length).slice(0, 3));
        this.cards.set(cols.map(c => {
          const own = trips.filter(t => t.collection_id === c.id);
          return { c, count: own.length, from: own.some(t => t.price > 0) ? Math.min(...own.filter(t => t.price > 0).map(t => t.price)) : 0,
            image: imageUrl(c.cover_image || own.find(t => t.cover_image)?.cover_image) };
        }));
      });
    });
    this.api.getBlogs().subscribe(b => this.blogs.set(b.slice(0, 3)));
  }

  scroll(dir: number) {
    document.querySelector('.rail')?.scrollBy({ left: dir * 460, behavior: 'smooth' });
  }
}

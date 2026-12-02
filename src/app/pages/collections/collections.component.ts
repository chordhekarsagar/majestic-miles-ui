import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { Collection } from '../../core/models';
import { PageHeroComponent } from '../../shared/page-hero.component';
import { imageUrl } from '../../shared/media';

interface Card { c: Collection; count: number; from: number; image: string | null; }

@Component({
  selector: 'app-collections',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeroComponent],
  template: `
    <app-page-hero eyebrow="All collections" title="Where do you want to wander?"
      subtitle="Weekend escapes, monsoon treks, backpacking circuits and international group trips."
      [crumbs]="[{label:'Home', link:['/']}, {label:'Collections'}]" />

    <section class="section container">
      <div class="grid grid-3">
        <a *ngFor="let k of cards()" class="cc" [routerLink]="['/collections', k.c.slug]">
          <div class="img" [style.background]="k.image ? 'url(' + k.image + ') center/cover' : grad(k.c.slug)"></div>
          <div class="body">
            <h3>{{ k.c.name }}</h3>
            <p class="tag">{{ k.c.tagline }}</p>
            <p class="muted desc">{{ k.c.description }}</p>
            <p class="foot"><span>{{ k.count }} {{ k.count === 1 ? 'tour' : 'tours' }}<ng-container *ngIf="k.from > 0"> · from ₹{{ k.from | number:'1.0-0' }}</ng-container></span>
              <b>See trips →</b></p>
          </div>
        </a>
      </div>
    </section>
  `,
  styles: [`
    .cc { display: flex; flex-direction: column; background: #fff; border: 1px solid var(--line);
      border-radius: 18px; overflow: hidden; color: var(--ink); transition: transform .18s, box-shadow .18s; }
    .cc:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
    .img { height: 190px; }
    .body { padding: 18px 20px 20px; display: flex; flex-direction: column; flex: 1; }
    h3 { margin-bottom: 2px; font-size: 1.25rem; }
    .tag { color: var(--pine); font-weight: 600; margin-bottom: 6px; font-size: .92rem; }
    .desc { font-size: .9rem; flex: 1; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    .foot { display: flex; justify-content: space-between; font-size: .85rem; margin: 8px 0 0; color: var(--slate); }
    .foot b { color: var(--pine-deep); }
  `]
})
export class CollectionsComponent implements OnInit {
  private api = inject(ApiService);
  cards = signal<Card[]>([]);
  private grads = ['linear-gradient(160deg,#4169e1,#1c2321)', 'linear-gradient(160deg,#f08a24,#7a2d1a)',
    'linear-gradient(160deg,#2d8a6e,#0b2b21)', 'linear-gradient(160deg,#a8325e,#2a1030)',
    'linear-gradient(160deg,#ffb238,#a35c00)', 'linear-gradient(160deg,#7b3fbf,#1c1240)'];
  grad(slug: string) { let h = 0; for (const ch of slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return this.grads[h % this.grads.length]; }

  ngOnInit() {
    this.api.getTrips().subscribe(trips => this.api.getCollections().subscribe(cols =>
      this.cards.set(cols.map(c => {
        const own = trips.filter(t => t.collection_id === c.id);
        const priced = own.filter(t => t.price > 0).map(t => t.price);
        return { c, count: own.length, from: priced.length ? Math.min(...priced) : 0,
          image: imageUrl(c.cover_image || own.find(t => t.cover_image)?.cover_image) };
      }))));
  }
}

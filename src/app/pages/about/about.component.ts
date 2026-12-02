import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { PageHeroComponent } from '../../shared/page-hero.component';
import { whatsappLink } from '../../shared/media';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterLink, PageHeroComponent],
  template: `
    <app-page-hero eyebrow="Our story" title="It started with one question"
      subtitle="Travel with strangers, return with friends."
      [crumbs]="[{label:'Home', link:['/']}, {label:'About us'}]" />

    <section class="section container narrow">
      <p>"Chalo, kuch majestic karte hain" — let's go make something majestic. A group of
      friends said it before every trip so often that they turned the line into a travel company.
      What began as weekend escapes with a few strangers has grown into a community
      of explorers who believe a trip is measured in stories, not kilometres.</p>
      <p>Today we run fixed-departure group trips across India and beyond: monsoon
      treks in the Sahyadris, houseboats in Kashmir, root bridges in Meghalaya and
      full-moon parties in Thailand. Every itinerary is planned end to end — stays,
      transport, food, permits — so all you have to do is show up with a backpack.</p>
    </section>

    <section class="container stats">
      <div><strong>{{ trips() }}+</strong><span>Trips to choose from</span></div>
      <div><strong>{{ collections() }}</strong><span>Trip collections</span></div>
      <div><strong>👥</strong><span>Small, friendly groups</span></div>
      <div><strong>🛟</strong><span>Trained trek leaders</span></div>
    </section>

    <section class="section container">
      <p class="eyebrow">What we stand for</p>
      <h2>Our promise</h2>
      <div class="grid grid-3" style="margin-top: 22px">
        <div class="card pad"><h3>🤝 Community first</h3>
          <p class="muted">Solo travellers welcome. Most people arrive alone and leave with a group chat that never goes quiet.</p></div>
        <div class="card pad"><h3>🛡️ Safety always</h3>
          <p class="muted">Certified trek leaders, vetted stays, first-aid trained crew and small group sizes.</p></div>
        <div class="card pad"><h3>💰 Honest pricing</h3>
          <p class="muted">What you see is what you pay. No surprise "taxes extra" at checkout.</p></div>
      </div>
    </section>

    <section class="container">
      <div class="cta">
        <div><h2>Ready for your next story?</h2><p>Pick a departure or chat with us — we reply fast.</p></div>
        <div class="btns">
          <a routerLink="/departures" class="btn btn-accent">See departures</a>
          <a [href]="wa" target="_blank" rel="noopener" class="btn btn-ghost light">💬 WhatsApp us</a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .narrow { max-width: 820px; }
    .narrow p { font-size: 1.05rem; line-height: 1.8; }
    .stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
    @media (max-width: 720px) { .stats { grid-template-columns: 1fr 1fr; } }
    .stats div { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 20px; text-align: center; }
    .stats strong { display: block; font-family: var(--display); font-size: 2rem; color: var(--pine-deep); }
    .stats span { color: var(--slate); font-size: .88rem; }
    .pad { padding: 24px; }
    .cta { background: linear-gradient(135deg, var(--ink), var(--pine-deep)); color: #fff; border-radius: 22px;
      padding: 38px; display: flex; justify-content: space-between; align-items: center; gap: 20px; flex-wrap: wrap; margin-top: 20px; }
    .cta h2 { color: #fff; margin-bottom: 4px; } .cta p { margin: 0; color: #d7e0da; }
    .btns { display: flex; gap: 12px; flex-wrap: wrap; }
    .btn-ghost.light { color: #fff; border-color: rgba(255,255,255,.4); }
  `]
})
export class AboutComponent implements OnInit {
  private api = inject(ApiService);
  trips = signal(0); collections = signal(0);
  wa = whatsappLink();
  ngOnInit() {
    this.api.getTrips().subscribe({ next: t => this.trips.set(t.length), error: () => {} });
    this.api.getCollections().subscribe({ next: c => this.collections.set(c.length), error: () => {} });
  }
}

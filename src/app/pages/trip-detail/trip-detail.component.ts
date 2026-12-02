import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Departure, Trip } from '../../core/models';
import { TripGalleryComponent } from '../../shared/trip-gallery.component';
import { TripItineraryComponent } from '../../shared/trip-itinerary.component';
import { TripInclusionsComponent } from '../../shared/trip-inclusions.component';
import { TripAboutComponent } from '../../shared/trip-about.component';
import { whatsappLink } from '../../shared/media';

@Component({
  selector: 'app-trip-detail',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TripGalleryComponent, TripItineraryComponent,
    TripInclusionsComponent, TripAboutComponent],
  template: `
    <section class="container page" *ngIf="trip() as t">
      <nav class="crumbs">
        <a routerLink="/">Home</a> /
        <ng-container *ngIf="t.collections"><a [routerLink]="['/collections', t.collections.slug]">{{ t.collections.name }}</a> / </ng-container>
        <span>{{ t.title }}</span>
      </nav>
      <h1>{{ t.title }}</h1>
      <div class="meta">
        <span class="badge">🗓️ {{ t.duration_label || t.duration_days + ' Days' }}</span>
        <span class="badge">💪 {{ t.difficulty }}</span>
        <span class="badge" *ngIf="t.location">📍 {{ t.location }}</span>
        <span class="badge gold" *ngIf="t.is_featured">⭐ Featured</span>
      </div>

      <app-trip-gallery [items]="t.gallery || []" />

      <div class="cols">
        <div class="main">
          <h2>📖 Overview</h2>
          <app-trip-about [trip]="t" />

          <!-- Departures -->
          <h2 class="gap" id="dates">📅 Upcoming departures</h2>
          <div class="deps" *ngIf="t.departures?.length; else nodeps">
            <button type="button" class="dep" *ngFor="let d of t.departures" [class.sel]="form.departure_id === d.id"
                    [disabled]="d.availability === 'sold_out'" (click)="pick(d)">
              <span class="d-date">{{ d.start_date | date:'EEE, d MMM' }}<ng-container *ngIf="d.end_date && d.end_date !== d.start_date"> – {{ d.end_date | date:'d MMM' }}</ng-container></span>
              <span class="d-price">₹{{ (d.price_override ?? t.price) | number:'1.0-0' }}</span>
              <span class="d-av" [ngClass]="d.availability">
                {{ d.availability === 'sold_out' ? 'Sold out' : d.availability === 'filling_fast' ? '🔥 ' + d.seats_left + ' seats left' : '✅ Available' }}
              </span>
            </button>
          </div>
          <ng-template #nodeps>
            <p class="muted">No dates are scheduled yet.
              <a [href]="wa(t)" target="_blank" rel="noopener">Ask us on WhatsApp 💬</a> and we'll tell you about the next batch.</p>
          </ng-template>

          <h2 class="gap">🗺️ Itinerary</h2>
          <app-trip-itinerary [itinerary]="t.itinerary" />

          <h2 class="gap">🎒 Inclusions &amp; exclusions</h2>
          <app-trip-inclusions [inclusions]="t.inclusions" [exclusions]="t.exclusions" />

          <!-- Booking -->
          <div id="book" class="card book">
            <h2>✉️ Book / enquire</h2>
            <p class="ok" *ngIf="booked()">🎉 Enquiry received! We'll call you shortly to confirm.</p>
            <form *ngIf="!booked()" (ngSubmit)="submit(t)">
              <div class="row2">
                <div><label for="name">Full name</label><input id="name" name="name" [(ngModel)]="form.full_name" required></div>
                <div><label for="phone">Phone</label><input id="phone" name="phone" [(ngModel)]="form.phone" required></div>
              </div>
              <div class="row2">
                <div><label for="email">Email</label><input id="email" name="email" type="email" [(ngModel)]="form.email" required></div>
                <div><label for="trav">Travellers</label><input id="trav" name="trav" type="number" min="1" [(ngModel)]="form.travellers"></div>
              </div>
              <ng-container *ngIf="t.departures?.length">
                <label for="dep">Preferred departure</label>
                <select id="dep" name="dep" [(ngModel)]="form.departure_id">
                  <option value="">Any upcoming date</option>
                  <option *ngFor="let d of t.departures" [value]="d.id" [disabled]="d.availability === 'sold_out'">
                    {{ d.start_date | date:'d MMM y' }} — {{ d.availability === 'sold_out' ? 'Sold out' : d.seats_left + ' seats left' }}
                  </option>
                </select>
              </ng-container>
              <label for="msg">Message (optional)</label>
              <textarea id="msg" name="msg" rows="3" [(ngModel)]="form.message"></textarea>
              <button class="btn btn-primary" type="submit" [disabled]="sending()">{{ sending() ? 'Sending…' : 'Send enquiry' }}</button>
              <p class="err" *ngIf="error()">{{ error() }}</p>
            </form>
          </div>
        </div>

        <!-- Sticky price card -->
        <aside class="side">
          <div class="card price">
            <span class="from">Starting from</span>
            <strong *ngIf="t.price > 0; else onreq">₹{{ t.price | number:'1.0-0' }}</strong>
            <ng-template #onreq><strong class="sm">On request</strong></ng-template>
            <small class="muted" *ngIf="t.price > 0">per person</small>
            <button type="button" class="btn btn-primary block" (click)="scrollToBook()">Book now</button>
            <a [href]="wa(t)" target="_blank" rel="noopener" class="btn btn-ghost block">💬 Ask on WhatsApp</a>
          </div>
          <div class="card trust">
            <p>⚡ Quick confirmation</p>
            <p>👥 Small groups, verified leaders</p>
            <p>💰 Best price guarantee</p>
            <p>🛟 First-aid &amp; safety support</p>
          </div>
        </aside>
      </div>
    </section>
  `,
  styles: [`
    .page { padding-top: 28px; }
    .crumbs { font-size: .86rem; color: var(--slate); margin-bottom: 10px; }
    .crumbs a { color: var(--slate); text-decoration: underline; }
    h1 { font-size: clamp(1.8rem, 4vw, 2.6rem); margin-bottom: 10px; }
    .meta { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 22px; }
    .cols { display: grid; grid-template-columns: 1.7fr 1fr; gap: 40px; margin-top: 40px; align-items: start; }
    @media (max-width: 900px) { .cols { grid-template-columns: 1fr; } .side { order: -1; } }
    h2.gap { margin-top: 44px; }
    .side { position: sticky; top: 88px; display: grid; gap: 16px; }
    @media (max-width: 900px) { .side { position: static; } }
    .price { padding: 22px; display: grid; gap: 4px; border-radius: 18px; }
    .price .from { font-size: .78rem; text-transform: uppercase; letter-spacing: .08em; color: var(--slate); }
    .price strong { font-family: var(--display); font-size: 2.1rem; line-height: 1.1; }
    .price strong.sm { font-size: 1.4rem; }
    .block { display: block; width: 100%; text-align: center; margin-top: 12px; }
    .trust { padding: 16px 22px; border-radius: 18px; }
    .trust p { margin: 6px 0; font-size: .92rem; }
    .deps { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px; }
    .dep { text-align: left; background: #fff; border: 1.5px solid var(--line); border-radius: 14px; padding: 14px;
      cursor: pointer; font: inherit; display: grid; gap: 4px; transition: all .15s; }
    .dep:hover:not(:disabled) { border-color: var(--pine); transform: translateY(-2px); }
    .dep.sel { border-color: var(--pine); background: #f3f6ff; box-shadow: 0 0 0 3px #dbe3fb; }
    .dep:disabled { opacity: .55; cursor: not-allowed; }
    .d-date { font-weight: 700; } .d-price { font-family: var(--display); font-size: 1.1rem; }
    .d-av { font-size: .82rem; font-weight: 600; color: #1f7a45; }
    .d-av.filling_fast { color: #c2570c; } .d-av.sold_out { color: #b3372f; }
    .book { padding: 26px; margin-top: 44px; scroll-margin-top: 90px; }
    .book h2 { font-size: 1.5rem; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    @media (max-width: 560px) { .row2 { grid-template-columns: 1fr; } }
    .ok { background: #eaf6ef; border: 1px solid #bfe3cd; padding: 14px; border-radius: 10px; color: var(--pine-deep); }
    .err { color: #b3372f; font-size: .88rem; }
  `]
})
export class TripDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);

  trip = signal<Trip | null>(null);
  sending = signal(false);
  booked = signal(false);
  error = signal('');

  form = { full_name: '', email: '', phone: '', travellers: 1, departure_id: '', message: '' };

  wa = (t: Trip) => whatsappLink(`Hi Majestic Miles, I'm interested in "${t.title}". Please share details.`);

  ngOnInit() {
    this.route.paramMap.subscribe(p => {
      this.api.getTrip(p.get('slug')!).subscribe(t => {
        this.trip.set(t);
        const wanted = this.route.snapshot.queryParamMap.get('departure');
        if (wanted && t.departures?.some(d => d.id === wanted && d.availability !== 'sold_out')) {
          this.form.departure_id = wanted;
        }
        // Arriving from "View details" (#book): the form only exists once the trip has rendered.
        if (this.route.snapshot.fragment === 'book') setTimeout(() => this.scrollToBook(), 100);
      });
    });
  }

  pick(d: Departure) {
    this.form.departure_id = this.form.departure_id === d.id ? '' : d.id;
    this.scrollToBook();
  }

  /** Plain href="#book" would resolve against <base href="/"> and jump to the home page. */
  scrollToBook() {
    document.getElementById('book')?.scrollIntoView({ behavior: 'smooth' });
  }

  submit(t: Trip) {
    if (!this.form.full_name || !this.form.email || !this.form.phone) {
      this.error.set('Name, email and phone are required.');
      return;
    }
    this.sending.set(true);
    this.error.set('');
    this.api.createBooking({
      trip_id: t.id, full_name: this.form.full_name, email: this.form.email, phone: this.form.phone,
      travellers: this.form.travellers, message: this.form.message,
      departure_id: this.form.departure_id || undefined
    }).subscribe({
      next: () => { this.booked.set(true); this.sending.set(false); },
      error: e => { this.error.set(e?.error?.error || 'Something went wrong — please try again.'); this.sending.set(false); }
    });
  }
}

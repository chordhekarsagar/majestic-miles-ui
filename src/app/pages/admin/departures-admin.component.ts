import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Departure, Trip } from '../../core/models';

type AdminDep = Departure & { trips?: any };

@Component({
  selector: 'app-departures-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="section container">
      <a routerLink="/admin" class="back">← Dashboard</a>
      <p class="eyebrow">Admin</p>
      <h1>Departures</h1>

      <form class="card form" (ngSubmit)="save()">
        <h3>{{ editing() ? 'Edit departure' : 'Add departure' }}</h3>
        <div class="grid g4">
          <div class="span2"><label>Trip</label>
            <select name="trip" [(ngModel)]="f.trip_id" required [disabled]="!!editing()">
              <option value="">Select trip…</option>
              <option *ngFor="let t of trips()" [value]="t.id">{{ t.title }}</option>
            </select></div>
          <div><label>Start date</label><input type="date" name="start" [(ngModel)]="f.start_date" required></div>
          <div><label>End date</label><input type="date" name="end" [(ngModel)]="f.end_date"></div>
          <div><label>Start time</label><input type="time" name="time" [(ngModel)]="f.start_time"></div>
          <div><label>Total seats</label><input type="number" min="0" name="total" [(ngModel)]="f.seats_total"></div>
          <div><label>Seats booked</label><input type="number" min="0" name="booked" [(ngModel)]="f.seats_booked"></div>
          <div><label>Price override (₹)</label><input type="number" min="0" name="price" [(ngModel)]="f.price_override" placeholder="Trip price"></div>
          <div><label>Status</label>
            <select name="status" [(ngModel)]="f.status"><option value="open">Open</option><option value="closed">Closed (hidden)</option></select></div>
        </div>
        <div class="btns">
          <button class="btn btn-primary" type="submit">{{ editing() ? 'Save changes' : 'Add departure' }}</button>
          <button class="btn btn-ghost" type="button" *ngIf="editing()" (click)="reset()">Cancel</button>
        </div>
        <p class="err" *ngIf="error()">{{ error() }}</p>
      </form>

      <table class="tbl">
        <thead><tr><th>Trip</th><th>Dates</th><th>Seats</th><th>Price</th><th>Status</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let d of deps()">
            <td><strong>{{ d.trips?.title }}</strong></td>
            <td>{{ d.start_date | date:'d MMM y' }}<ng-container *ngIf="d.end_date && d.end_date !== d.start_date"> – {{ d.end_date | date:'d MMM' }}</ng-container>
              <span class="muted" *ngIf="d.start_time"> · {{ d.start_time.slice(0,5) }}</span></td>
            <td>{{ d.seats_booked }} / {{ d.seats_total }}</td>
            <td>{{ d.price_override ? '₹' + (d.price_override | number:'1.0-0') : '—' }}</td>
            <td><span class="badge" [class.gold]="d.status === 'open'">{{ d.status }}</span></td>
            <td class="ra"><button class="link" (click)="edit(d)">Edit</button>
              <button class="link danger" (click)="remove(d)">Delete</button></td>
          </tr>
          <tr *ngIf="!deps().length"><td colspan="6" class="muted">No departures yet.</td></tr>
        </tbody>
      </table>
    </section>
  `,
  styles: [`
    .back { display: inline-block; margin-bottom: 10px; }
    .form { padding: 22px; margin: 18px 0 28px; }
    .grid.g4 { grid-template-columns: repeat(4, 1fr); gap: 0 14px; }
    .span2 { grid-column: span 2; }
    @media (max-width: 760px) { .grid.g4 { grid-template-columns: 1fr 1fr; } }
    .btns { display: flex; gap: 10px; }
    .err { color: #b3372f; margin-top: 10px; }
    .tbl { width: 100%; border-collapse: collapse; background: #fff; border-radius: 12px; overflow: hidden; }
    .tbl th, .tbl td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--line); font-size: .92rem; }
    .tbl th { background: var(--cloud); font-size: .75rem; text-transform: uppercase; letter-spacing: .05em; }
    .ra { white-space: nowrap; }
    .link { background: none; border: 0; color: var(--pine); font-weight: 600; cursor: pointer; margin-right: 10px; font: inherit; }
    .link.danger { color: #b3372f; }
  `]
})
export class DeparturesAdminComponent implements OnInit {
  private api = inject(ApiService);
  trips = signal<Trip[]>([]);
  deps = signal<AdminDep[]>([]);
  editing = signal<string | null>(null);
  error = signal('');

  private blank = () => ({ trip_id: '', start_date: '', end_date: '', start_time: '', seats_total: 20,
    seats_booked: 0, price_override: null as number | null, status: 'open' });
  f: any = this.blank();

  ngOnInit() {
    this.api.adminGetTrips().subscribe(t => this.trips.set(t.filter(x => x.is_active)));
    this.load();
  }
  load() { this.api.adminGetDepartures().subscribe(d => this.deps.set(d as AdminDep[])); }

  edit(d: AdminDep) {
    this.editing.set(d.id);
    this.f = { trip_id: d.trip_id, start_date: d.start_date, end_date: d.end_date || '',
      start_time: d.start_time?.slice(0, 5) || '', seats_total: d.seats_total, seats_booked: d.seats_booked,
      price_override: d.price_override ?? null, status: d.status };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  reset() { this.editing.set(null); this.f = this.blank(); this.error.set(''); }

  save() {
    this.error.set('');
    if (!this.f.trip_id || !this.f.start_date) { this.error.set('Trip and start date are required.'); return; }
    const body = { ...this.f, end_date: this.f.end_date || null, start_time: this.f.start_time || null };
    const id = this.editing();
    const req = id ? this.api.adminUpdateDeparture(id, body) : this.api.adminCreateDeparture(body);
    req.subscribe({
      next: () => { this.reset(); this.load(); },
      error: e => this.error.set(e?.error?.error || 'Could not save departure.')
    });
  }

  remove(d: AdminDep) {
    if (!confirm('Delete this departure?')) return;
    this.api.adminDeleteDeparture(d.id).subscribe(() => this.load());
  }
}

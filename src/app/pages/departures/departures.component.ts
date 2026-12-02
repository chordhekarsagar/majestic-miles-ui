import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../core/api.service';
import { Departure } from '../../core/models';
import { DeparturesTableComponent } from '../../shared/departures-table.component';

@Component({
  selector: 'app-departures',
  standalone: true,
  imports: [CommonModule, DeparturesTableComponent],
  template: `
    <section class="section container">
      <p class="eyebrow">Explore</p>
      <h1>Upcoming departures</h1>
      <p class="muted">{{ filtered().length }} departures available</p>

      <div class="chips" *ngIf="collections().length > 1">
        <button [class.on]="!active()" (click)="active.set('')">All</button>
        <button *ngFor="let c of collections()" [class.on]="active() === c.slug" (click)="active.set(c.slug)">{{ c.name }}</button>
      </div>

      <app-departures-table [departures]="filtered()" [grouped]="true" />
    </section>
  `,
  styles: [`
    .chips { display: flex; gap: 8px; flex-wrap: wrap; margin: 18px 0 8px; }
    .chips button { border: 1.5px solid var(--line); background: #fff; border-radius: 999px;
      padding: 7px 16px; font: inherit; font-size: .88rem; font-weight: 600; cursor: pointer; }
    .chips button.on { background: var(--pine); border-color: var(--pine); color: #fff; }
  `]
})
export class DeparturesComponent implements OnInit {
  private api = inject(ApiService);
  all = signal<Departure[]>([]);
  active = signal('');

  collections = computed(() => {
    const m = new Map<string, { slug: string; name: string }>();
    this.all().forEach(d => { const c = d.trips?.collections; if (c) m.set(c.slug, c); });
    return [...m.values()];
  });
  filtered = computed(() => this.active()
    ? this.all().filter(d => d.trips?.collections?.slug === this.active()) : this.all());

  ngOnInit() { this.api.getDepartures({ limit: 500 }).subscribe({ next: d => this.all.set(d), error: () => {} }); }
}

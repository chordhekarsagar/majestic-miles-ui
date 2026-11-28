import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItineraryDay } from '../core/models';
import { ParsedDay, parseDetails } from './trip-icons';

@Component({
  selector: 'app-trip-itinerary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="itin">
      <article class="day-card" *ngFor="let d of days">
        <header>
          <span class="day-pill" [class.night]="d.day.day === 0">
            {{ d.day.day === 0 ? '🌙 Departure night' : '☀️ Day ' + d.day.day }}
          </span>
          <h3>{{ d.day.title }}</h3>
        </header>

        <p class="intro" *ngIf="d.parsed.intro && !d.parsed.pickups">{{ d.parsed.intro }}</p>

        <!-- Pickup points as chips -->
        <ng-container *ngIf="d.parsed.pickups">
          <p class="intro">🚏 Pickup points</p>
          <div class="chips">
            <span class="chip" *ngFor="let s of d.parsed.steps">
              <b>🕙 {{ s.time }}</b> {{ s.text }}
            </span>
          </div>
        </ng-container>

        <!-- Timeline -->
        <ol class="timeline" *ngIf="!d.parsed.pickups && d.parsed.steps.length">
          <li *ngFor="let s of d.parsed.steps">
            <span class="dot">{{ s.emoji }}</span>
            <div class="step">
              <time>{{ s.time }}</time>
              <p>{{ s.text }}</p>
            </div>
          </li>
        </ol>

        <p class="note" *ngFor="let n of d.parsed.notes">📝 {{ n }}</p>
        <p class="plain" *ngIf="!d.parsed.steps.length && !d.parsed.intro">{{ d.day.details }}</p>
      </article>
    </div>
  `,
  styles: [`
    .itin { display: grid; gap: 18px; }
    .day-card { background: var(--paper); border: 1px solid var(--line);
      border-radius: var(--radius); padding: 22px 24px; box-shadow: var(--shadow); }
    header { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
    header h3 { margin: 0; font-size: 1.15rem; }
    .day-pill { background: #fff4de; color: #9a5b00; border: 1px solid #ffd896;
      font-weight: 700; font-size: 0.78rem; padding: 5px 12px; border-radius: 999px; }
    .day-pill.night { background: #eaeefc; color: var(--pine-deep); border-color: #c5d0f5; }
    .intro { color: var(--slate); margin: 0 0 10px; font-weight: 500; }
    .chips { display: flex; flex-wrap: wrap; gap: 8px; }
    .chip { background: var(--cloud); border: 1px solid var(--line); border-radius: 10px;
      padding: 7px 12px; font-size: 0.86rem; }
    .chip b { color: var(--pine-deep); margin-right: 4px; }
    .timeline { list-style: none; margin: 4px 0 0; padding: 0; position: relative; }
    .timeline::before { content: ''; position: absolute; left: 19px; top: 8px; bottom: 8px;
      width: 2px; background: repeating-linear-gradient(var(--line) 0 6px, transparent 6px 12px); }
    .timeline li { display: flex; gap: 14px; padding: 8px 0; position: relative; }
    .dot { flex-shrink: 0; width: 40px; height: 40px; border-radius: 50%; display: grid;
      place-items: center; font-size: 1.25rem; background: #fff; border: 2px solid var(--pine);
      z-index: 1; }
    .step time { font-weight: 800; font-size: 0.8rem; letter-spacing: 0.04em; color: var(--pine-deep); }
    .step p { margin: 2px 0 0; line-height: 1.5; }
    .note { margin: 12px 0 0; padding: 10px 14px; background: #fff9ec;
      border-left: 3px solid var(--marigold); border-radius: 6px; font-size: 0.92rem; }
    .plain { margin: 0; color: var(--slate); }
  `]
})
export class TripItineraryComponent {
  days: { day: ItineraryDay; parsed: ParsedDay }[] = [];

  @Input() set itinerary(v: ItineraryDay[] | undefined) {
    this.days = (v || []).map(day => ({ day, parsed: parseDetails(day.details) }));
  }
}

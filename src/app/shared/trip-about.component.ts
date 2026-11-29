import { Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Trip } from '../core/models';
import { Fact, ParsedAbout, parseAbout } from './trip-icons';

@Component({
  selector: 'app-trip-about',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="about" *ngIf="data() as a">
      <!-- Intro -->
      <div class="intro" [class.clamped]="!expanded() && longIntro()">
        <p *ngFor="let p of a.intro">{{ p }}</p>
      </div>
      <button class="link" *ngIf="longIntro()" (click)="expanded.set(!expanded())">
        {{ expanded() ? '🔼 Show less' : '🔽 Read more' }}
      </button>

      <!-- Quick facts -->
      <div class="facts" *ngIf="facts().length">
        <div class="fact" *ngFor="let f of facts()">
          <span class="fe">{{ f.emoji }}</span>
          <div><small>{{ f.label }}</small><strong>{{ f.value }}</strong></div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="panel" *ngIf="a.sections.length">
        <div class="tabs" role="tablist">
          <button *ngFor="let s of a.sections; let i = index" role="tab"
                  [class.on]="i === tab()" [attr.aria-selected]="i === tab()"
                  (click)="tab.set(i)">
            {{ s.tabEmoji }} {{ s.title }}
            <span class="count" *ngIf="s.kind === 'carry'">{{ packedCount() }}/{{ s.items.length }}</span>
          </button>
        </div>

        <ng-container *ngIf="a.sections[tab()] as s">
          <!-- Highlights -->
          <div class="hl-grid" *ngIf="s.kind === 'highlights'">
            <div class="hl" *ngFor="let it of s.items">
              <span class="he">{{ it.emoji }}</span><span>{{ it.text }}</span>
            </div>
          </div>

          <!-- Packing checklist -->
          <div *ngIf="s.kind === 'carry'">
            <div class="progress">
              <div class="bar"><i [style.width.%]="packedPct(s.items.length)"></i></div>
              <span>{{ packedCount() === s.items.length && s.items.length
                  ? '🎉 All packed — you\\'re ready!' : '🎒 ' + packedCount() + ' of ' + s.items.length + ' packed' }}</span>
              <button class="link" *ngIf="packedCount()" (click)="clearPacked()">Reset</button>
            </div>
            <div class="carry-grid">
              <label class="carry" *ngFor="let it of s.items" [class.done]="isPacked(it.text)">
                <input type="checkbox" [checked]="isPacked(it.text)" (change)="togglePacked(it.text)">
                <span class="ce">{{ it.emoji }}</span>
                <span class="ct">{{ it.text }}</span>
                <span class="tick">✔</span>
              </label>
            </div>
          </div>

          <!-- Notes -->
          <ul class="notes" *ngIf="s.kind === 'notes' || s.kind === 'text'">
            <li *ngFor="let it of s.items"><span class="ne">{{ it.emoji }}</span>{{ it.text }}</li>
          </ul>
        </ng-container>
      </div>
    </div>
  `,
  styles: [`
    .about { display: grid; gap: 18px; }
    .intro p { margin: 0 0 10px; line-height: 1.7; font-size: 1.02rem; }
    .intro.clamped { max-height: 7.6em; overflow: hidden; position: relative;
      -webkit-mask-image: linear-gradient(#000 60%, transparent); mask-image: linear-gradient(#000 60%, transparent); }
    .link { background: none; border: 0; color: var(--pine-deep); font-weight: 600;
      cursor: pointer; padding: 0; justify-self: start; font-size: 0.9rem; }
    .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
    .fact { display: flex; align-items: center; gap: 12px; background: var(--paper);
      border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; box-shadow: var(--shadow); }
    .fe { font-size: 1.6rem; }
    .fact small { display: block; color: var(--slate); font-size: 0.72rem;
      text-transform: uppercase; letter-spacing: .06em; }
    .fact strong { font-size: 0.95rem; line-height: 1.3; }
    .panel { background: var(--paper); border: 1px solid var(--line); border-radius: var(--radius);
      padding: 16px; box-shadow: var(--shadow); }
    .tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px;
      background: var(--cloud); padding: 5px; border-radius: 12px; }
    .tabs button { flex: 1 1 auto; border: 0; background: transparent; padding: 9px 14px;
      border-radius: 9px; font: inherit; font-weight: 600; font-size: 0.9rem; cursor: pointer;
      color: var(--slate); transition: all .15s; }
    .tabs button:hover { color: var(--ink); }
    .tabs button.on { background: var(--paper); color: var(--pine-deep);
      box-shadow: 0 2px 8px rgba(28,35,33,.1); }
    .count { background: var(--pine); color: #fff; font-size: .7rem; border-radius: 999px;
      padding: 1px 7px; margin-left: 4px; }
    .hl-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
    .hl { display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 12px;
      background: linear-gradient(135deg, #f3f6ff, #fff); border: 1px solid #dbe3fb;
      transition: transform .15s, box-shadow .15s; }
    .hl:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
    .he { font-size: 1.6rem; }
    .progress { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 12px;
      font-size: .9rem; font-weight: 600; }
    .bar { flex: 1 1 140px; height: 8px; background: var(--line); border-radius: 99px; overflow: hidden; }
    .bar i { display: block; height: 100%; background: linear-gradient(90deg, var(--pine), #1f9d55);
      transition: width .25s; }
    .carry-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 8px; }
    .carry { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 10px;
      border: 1px solid var(--line); cursor: pointer; user-select: none; transition: all .15s; }
    .carry:hover { border-color: var(--pine); }
    .carry input { display: none; }
    .ce { font-size: 1.3rem; }
    .ct { flex: 1; font-size: .92rem; }
    .tick { width: 22px; height: 22px; border-radius: 50%; border: 2px solid var(--line);
      display: grid; place-items: center; font-size: .7rem; color: transparent; }
    .carry.done { background: #f1faf4; border-color: #c8e8d3; }
    .carry.done .ct { text-decoration: line-through; color: var(--slate); }
    .carry.done .tick { background: #1f9d55; border-color: #1f9d55; color: #fff; }
    .notes { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
    .notes li { display: flex; gap: 12px; align-items: flex-start; background: #fff9ec;
      border-left: 3px solid var(--marigold); border-radius: 8px; padding: 11px 14px; line-height: 1.5; }
    .ne { font-size: 1.2rem; }
  `]
})
export class TripAboutComponent {
  private slug = '';
  data = signal<ParsedAbout | null>(null);
  facts = signal<Fact[]>([]);
  tab = signal(0);
  expanded = signal(false);
  packed = signal<Set<string>>(new Set());
  packedCount = computed(() => this.packed().size);
  longIntro = computed(() => (this.data()?.intro.join(' ').length ?? 0) > 420);

  @Input() set trip(t: Trip | null) {
    if (!t) return;
    this.slug = t.slug;
    const parsed = parseAbout(t.description || t.summary || '');
    this.data.set(parsed);

    const base: Fact[] = [
      { label: 'Duration', value: t.duration_label || `${t.duration_days} Days`, emoji: '🗓️' },
      { label: 'Difficulty', value: `${t.difficulty} ${this.meter(t.difficulty)}`, emoji: '💪' },
      ...(t.location ? [{ label: 'Location', value: t.location, emoji: '📍' }] : [])
    ];
    this.facts.set([...base, ...parsed.facts]);
    this.tab.set(0);
    this.packed.set(this.load());
  }

  private meter(d: string) {
    return d === 'Easy' ? '⛰️' : d === 'Moderate' ? '⛰️⛰️' : '⛰️⛰️⛰️';
  }

  isPacked(k: string) { return this.packed().has(k); }
  packedPct(total: number) { return total ? (this.packedCount() / total) * 100 : 0; }

  togglePacked(k: string) {
    const next = new Set(this.packed());
    next.has(k) ? next.delete(k) : next.add(k);
    this.packed.set(next);
    this.save();
  }
  clearPacked() { this.packed.set(new Set()); this.save(); }

  private key() { return `packed:${this.slug}`; }
  private load(): Set<string> {
    try { return new Set(JSON.parse(localStorage.getItem(this.key()) || '[]')); } catch { return new Set(); }
  }
  private save() {
    try { localStorage.setItem(this.key(), JSON.stringify([...this.packed()])); } catch { /* private mode */ }
  }
}

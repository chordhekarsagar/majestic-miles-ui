import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { excludeEmoji, includeEmoji } from './trip-icons';

@Component({
  selector: 'app-trip-inclusions',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="wrap">
      <section class="panel yes" *ngIf="inclusions?.length">
        <h3>✅ What's included</h3>
        <ul>
          <li *ngFor="let i of inclusions">
            <span class="ico">{{ inc(i) }}</span>
            <span class="txt">{{ i }}</span>
            <span class="mark">✔</span>
          </li>
        </ul>
      </section>

      <section class="panel no" *ngIf="exclusions?.length">
        <h3>❌ What's not included</h3>
        <ul>
          <li *ngFor="let e of exclusions">
            <span class="ico">{{ exc(e) }}</span>
            <span class="txt">{{ e }}</span>
            <span class="mark">✘</span>
          </li>
        </ul>
      </section>
    </div>
  `,
  styles: [`
    .wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
    @media (max-width: 700px) { .wrap { grid-template-columns: 1fr; } }
    .panel { border-radius: var(--radius); padding: 20px 22px; border: 1px solid; }
    .panel h3 { margin: 0 0 12px; font-size: 1.1rem; }
    .yes { background: #f1faf4; border-color: #c8e8d3; }
    .no { background: #fdf3f2; border-color: #f2cdc9; }
    ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
    li { display: flex; align-items: center; gap: 12px; background: #fff;
      border-radius: 10px; padding: 9px 12px; box-shadow: 0 1px 2px rgba(0,0,0,.04); }
    .ico { font-size: 1.3rem; width: 32px; text-align: center; flex-shrink: 0; }
    .txt { flex: 1; font-size: 0.94rem; line-height: 1.35; }
    .mark { font-weight: 800; flex-shrink: 0; }
    .yes .mark { color: #1f9d55; }
    .no .mark { color: #d64535; }
  `]
})
export class TripInclusionsComponent {
  @Input() inclusions: string[] | undefined;
  @Input() exclusions: string[] | undefined;
  inc = includeEmoji;
  exc = excludeEmoji;
}

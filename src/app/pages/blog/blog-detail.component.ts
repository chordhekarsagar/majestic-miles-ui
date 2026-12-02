import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { BlogPost } from '../../core/models';
import { PageHeroComponent } from '../../shared/page-hero.component';
import { imageUrl, whatsappLink } from '../../shared/media';

@Component({
  selector: 'app-blog-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeroComponent],
  template: `
    <ng-container *ngIf="post() as p">
      <app-page-hero [title]="p.title" [eyebrow]="(p.created_at | date:'d MMMM y') || ''" [image]="img(p)"
        [crumbs]="[{label:'Home', link:['/']}, {label:'Travel guides', link:['/blog']}, {label: p.title}]" />
      <article class="section container narrow">
        <p class="lead" *ngIf="p.excerpt">{{ p.excerpt }}</p>
        <p class="body">{{ p.body }}</p>
        <div class="cta card">
          <div><strong>Planning this trip?</strong><p class="muted">See upcoming departures or ask us anything.</p></div>
          <div class="btns">
            <a routerLink="/departures" class="btn btn-primary">See departures</a>
            <a [href]="wa" target="_blank" rel="noopener" class="btn btn-ghost">💬 WhatsApp</a>
          </div>
        </div>
        <a routerLink="/blog" class="back">← All guides</a>
      </article>
    </ng-container>
    <section class="section container narrow" *ngIf="missing()">
      <h1>Guide not found</h1>
      <p class="muted">This guide may have moved. <a routerLink="/blog">Browse all guides →</a></p>
    </section>
  `,
  styles: [`
    .narrow { max-width: 760px; }
    .lead { font-size: 1.2rem; color: var(--slate); font-weight: 500; }
    .body { font-size: 1.05rem; line-height: 1.85; white-space: pre-line; }
    .cta { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
      padding: 22px 26px; margin: 36px 0 22px; border-radius: 18px; }
    .cta p { margin: 0; } .btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .back { font-weight: 600; }
  `]
})
export class BlogDetailComponent implements OnInit {
  private api = inject(ApiService);
  private route = inject(ActivatedRoute);
  post = signal<BlogPost | null>(null);
  missing = signal(false);
  wa = whatsappLink();
  img = (p: BlogPost) => imageUrl(p.cover_image);
  ngOnInit() {
    this.route.paramMap.subscribe(p =>
      this.api.getBlog(p.get('slug')!).subscribe({
        next: b => { this.post.set(b); this.missing.set(false); },
        error: () => { this.post.set(null); this.missing.set(true); }
      }));
  }
}

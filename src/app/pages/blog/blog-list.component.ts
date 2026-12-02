import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { BlogPost } from '../../core/models';
import { PageHeroComponent } from '../../shared/page-hero.component';
import { imageUrl } from '../../shared/media';

@Component({
  selector: 'app-blog-list',
  standalone: true,
  imports: [CommonModule, RouterLink, PageHeroComponent],
  template: `
    <app-page-hero eyebrow="Travel guides" title="Read before you wander"
      subtitle="Route plans, packing lists and tips from our trip leaders."
      [crumbs]="[{label:'Home', link:['/']}, {label:'Travel guides'}]" />

    <section class="section container">
      <div class="grid grid-3">
        <a *ngFor="let b of posts(); let i = index" [routerLink]="['/blog', b.slug]" class="post">
          <div class="img" [style.background]="bg(b, i)"><span>{{ emoji(i) }}</span></div>
          <div class="body">
            <small>{{ b.created_at | date:'d MMM y' }}</small>
            <h3>{{ b.title }}</h3>
            <p class="muted">{{ b.excerpt }}</p>
            <b>Read guide →</b>
          </div>
        </a>
      </div>
      <p class="muted" *ngIf="!posts().length">Guides are on the way — check back soon.</p>
    </section>
  `,
  styles: [`
    .post { display: flex; flex-direction: column; background: #fff; border: 1px solid var(--line);
      border-radius: 18px; overflow: hidden; color: var(--ink); transition: transform .18s, box-shadow .18s; }
    .post:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
    .img { height: 170px; display: grid; place-items: center; font-size: 3rem; }
    .body { padding: 18px 20px 20px; display: flex; flex-direction: column; flex: 1; }
    small { color: var(--slate); font-size: .8rem; }
    h3 { margin: 4px 0 6px; }
    .body p { flex: 1; font-size: .92rem; }
    b { color: var(--pine-deep); font-size: .88rem; }
  `]
})
export class BlogListComponent implements OnInit {
  private api = inject(ApiService);
  posts = signal<BlogPost[]>([]);
  private grads = ['linear-gradient(135deg,#4169e1,#1c2321)', 'linear-gradient(135deg,#2d8a6e,#0b2b21)', 'linear-gradient(135deg,#f08a24,#7a2d1a)'];
  private emojis = ['🥾', '🏔️', '🧭'];
  emoji(i: number) { return this.emojis[i % 3]; }
  bg(b: BlogPost, i: number) {
    const img = imageUrl(b.cover_image);
    return img ? `url(${img}) center/cover` : this.grads[i % 3];
  }
  ngOnInit() { this.api.getBlogs().subscribe(p => this.posts.set(p)); }
}

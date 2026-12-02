import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { ApiService } from './core/api.service';
import { Collection } from './core/models';
import { whatsappLink } from './shared/media';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="nav">
      <div class="container nav-inner">
        <a routerLink="/" class="brand">Majestic<span> Miles</span></a>
        <div class="nav-right">
          <a routerLink="/contact-us" class="btn btn-primary enquire">Enquire</a>
          <button class="menu-btn" (click)="open.set(true)" aria-label="Open menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </div>
    </header>

    <!-- Slide-in menu -->
    <div class="scrim" [class.show]="open()" (click)="open.set(false)"></div>
    <aside class="drawer" [class.show]="open()" [attr.aria-hidden]="!open()">
      <div class="drawer-head">
        <span class="brand">Majestic<span> Miles</span></span>
        <button class="close" (click)="open.set(false)" aria-label="Close menu">✕</button>
      </div>
      <nav (click)="open.set(false)">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">🏠 Home</a>
        <a routerLink="/departures" routerLinkActive="active">📅 Upcoming departures</a>
        <p class="group">Trip collections</p>
        <a *ngFor="let c of collections()" class="sub" [routerLink]="['/collections', c.slug]">{{ c.name }}</a>
        <a routerLink="/blog" routerLinkActive="active">📝 Travel guides</a>
        <a routerLink="/about-us" routerLinkActive="active">ℹ️ About us</a>
        <a routerLink="/contact-us" routerLinkActive="active">📞 Contact us</a>
      </nav>
      <a class="btn btn-accent drawer-cta" [href]="wa" target="_blank" rel="noopener">💬 Chat on WhatsApp</a>
    </aside>

    <main><router-outlet /></main>

    <footer class="footer">
      <div class="container foot-grid">
        <div>
          <a routerLink="/" class="brand light">Majestic<span> Miles</span></a>
          <p class="muted">From strangers to travel buddies. From trips to lifelong memories.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <a routerLink="/departures">Upcoming departures</a>
          <a routerLink="/collections">All trips</a>
          <a routerLink="/blog">Travel guides</a>
        </div>
        <div>
          <h4>Company</h4>
          <a routerLink="/about-us">About us</a>
          <a routerLink="/contact-us">Contact us</a>
        </div>
        <div>
          <h4>Reach us</h4>
          <a [href]="wa" target="_blank" rel="noopener">WhatsApp +91 88506 23279</a>
          <a href="mailto:majesticmails25&#64;gmail.com">majesticmails25&#64;gmail.com</a>
        </div>
      </div>
      <div class="container copyright muted">© {{ year }} Majestic Miles. All rights reserved.</div>
    </footer>

    <a class="wa-float" [href]="wa" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">💬</a>
  `,
  styles: [`
    .nav { position: sticky; top: 0; z-index: 50; background: rgba(246,247,244,0.94);
      backdrop-filter: blur(8px); border-bottom: 1px solid var(--line); }
    .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 68px; }
    .brand { font-family: var(--display); font-weight: 800; font-size: 1.45rem; color: var(--ink); letter-spacing: -0.01em; }
    .brand span { color: var(--pine); }
    .brand.light { color: #fff; }
    .nav-right { display: flex; align-items: center; gap: 14px; }
    .enquire { padding: 9px 20px; }
    @media (max-width: 480px) { .enquire { display: none; } }
    .menu-btn { width: 42px; height: 42px; border: 0; background: none; cursor: pointer;
      display: flex; flex-direction: column; justify-content: center; gap: 5px; padding: 10px; }
    .menu-btn span { display: block; height: 2px; background: var(--ink); border-radius: 2px; }

    .scrim { position: fixed; inset: 0; background: rgba(28,35,33,.5); opacity: 0;
      pointer-events: none; transition: opacity .25s; z-index: 90; }
    .scrim.show { opacity: 1; pointer-events: auto; }
    .drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(360px, 88vw);
      background: var(--paper); z-index: 100; transform: translateX(100%); transition: transform .28s ease;
      display: flex; flex-direction: column; padding: 18px 22px 24px; overflow-y: auto; }
    .drawer.show { transform: none; box-shadow: -20px 0 50px rgba(0,0,0,.18); }
    .drawer-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .close { background: none; border: 0; font-size: 1.3rem; cursor: pointer; }
    .drawer nav { display: flex; flex-direction: column; flex: 1; }
    .drawer nav a { color: var(--ink); font-weight: 600; padding: 12px 4px; border-bottom: 1px solid var(--line); }
    .drawer nav a.active { color: var(--pine); }
    .drawer nav a.sub { font-weight: 500; padding: 8px 4px 8px 18px; border: 0; color: var(--slate); }
    .drawer nav a.sub:hover { color: var(--pine); }
    .group { margin: 14px 4px 2px; font-size: .72rem; font-weight: 700; letter-spacing: .12em;
      text-transform: uppercase; color: var(--slate); }
    .drawer-cta { text-align: center; margin-top: 18px; }

    .footer { background: var(--ink); color: #cfd8d3; padding: 56px 0 0; margin-top: 80px; }
    .foot-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1.3fr; gap: 32px; }
    @media (max-width: 820px) { .foot-grid { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 520px) { .foot-grid { grid-template-columns: 1fr; } }
    .footer h4 { color: #fff; }
    .footer a:not(.brand) { display: block; color: #cfd8d3; line-height: 2; }
    .footer a:not(.brand):hover { color: var(--marigold); }
    .footer .muted { color: #93a29c; }
    .copyright { border-top: 1px solid #33403b; margin-top: 40px; padding: 18px 20px; font-size: 0.85rem; }

    .wa-float { position: fixed; right: 18px; bottom: 18px; z-index: 60; width: 54px; height: 54px;
      border-radius: 50%; background: #25d366; display: grid; place-items: center;
      font-size: 1.6rem; box-shadow: 0 8px 24px rgba(37,211,102,.45); transition: transform .15s; }
    .wa-float:hover { transform: scale(1.08); }
  `]
})
export class AppComponent implements OnInit {
  private api = inject(ApiService);
  private router = inject(Router);

  open = signal(false);
  collections = signal<Collection[]>([]);
  year = new Date().getFullYear();
  wa = whatsappLink();

  ngOnInit() {
    this.api.getCollections().subscribe({ next: c => this.collections.set(c), error: () => {} });
    this.router.events.subscribe(e => { if (e instanceof NavigationEnd) this.open.set(false); });
  }
}

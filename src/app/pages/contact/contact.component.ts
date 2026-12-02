import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { PageHeroComponent } from '../../shared/page-hero.component';
import { whatsappLink } from '../../shared/media';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeroComponent],
  template: `
    <app-page-hero eyebrow="Contact us" title="Say hello"
      subtitle="Questions about a trip, a date or a custom group? We'd love to hear from you."
      [crumbs]="[{label:'Home', link:['/']}, {label:'Contact us'}]" />

    <section class="section container">
      <div class="cols">
        <div class="card pad">
          <h2>✉️ Send us a message</h2>
          <p class="ok" *ngIf="sent()">🎉 Message sent! We usually reply within a day.</p>
          <form *ngIf="!sent()" (ngSubmit)="submit()">
            <div class="row2">
              <div><label for="cname">Full name</label><input id="cname" name="cname" [(ngModel)]="form.full_name" required></div>
              <div><label for="cphone">Phone (optional)</label><input id="cphone" name="cphone" [(ngModel)]="form.phone"></div>
            </div>
            <label for="cemail">Email</label>
            <input id="cemail" name="cemail" type="email" [(ngModel)]="form.email" required>
            <label for="cmsg">Message</label>
            <textarea id="cmsg" name="cmsg" rows="5" [(ngModel)]="form.message" required></textarea>
            <button class="btn btn-primary" [disabled]="sending()">{{ sending() ? 'Sending…' : 'Send message' }}</button>
            <p class="err" *ngIf="error()">{{ error() }}</p>
          </form>
        </div>
        <div class="info">
          <a class="ic card" [href]="wa" target="_blank" rel="noopener">
            <span>💬</span><div><strong>WhatsApp</strong><small>+91 88506 23279 · fastest reply</small></div></a>
          <a class="ic card" href="mailto:majesticmails25&#64;gmail.com">
            <span>📧</span><div><strong>Email</strong><small>majesticmails25&#64;gmail.com</small></div></a>
          <a class="ic card" href="tel:+918850623279">
            <span>📞</span><div><strong>Call us</strong><small>+91 88506 23279</small></div></a>
          <div class="ic card"><span>📍</span><div><strong>Office</strong><small>Coming soon</small></div></div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .cols { display: grid; grid-template-columns: 1.5fr 1fr; gap: 32px; align-items: start; }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
    @media (max-width: 560px) { .row2 { grid-template-columns: 1fr; } }
    .info { display: grid; gap: 14px; }
    .ic { display: flex; align-items: center; gap: 16px; padding: 18px 20px; color: var(--ink); border-radius: 16px; }
    a.ic:hover { box-shadow: var(--shadow); }
    .ic span { font-size: 1.8rem; } .ic strong { display: block; } .ic small { color: var(--slate); }
    @media (max-width: 780px) { .cols { grid-template-columns: 1fr; } }
    .pad { padding: 28px; }
    .ok { background: #eaf6ef; border: 1px solid #bfe3cd; padding: 14px;
      border-radius: 10px; color: var(--pine-deep); }
    .err { color: #b3372f; font-size: 0.88rem; }
  `]
})
export class ContactComponent {
  private api = inject(ApiService);
  wa = whatsappLink();
  form = { full_name: '', email: '', phone: '', message: '' };
  sending = signal(false); sent = signal(false); error = signal('');

  submit() {
    if (!this.form.full_name || !this.form.email || !this.form.message) {
      this.error.set('Name, email and message are required.'); return;
    }
    this.sending.set(true); this.error.set('');
    this.api.sendContact(this.form).subscribe({
      next: () => { this.sent.set(true); this.sending.set(false); },
      error: () => { this.error.set('Could not send — please try again.'); this.sending.set(false); }
    });
  }
}

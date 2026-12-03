import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { Collection } from '../../core/models';
import { imageUrl } from '../../shared/media';
import { parsePhotoLink } from '../../shared/drive-link';

type AdminCollection = Collection & { trip_count: number };

@Component({
  selector: 'app-collections-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section class="section container">
      <a routerLink="/admin" class="back">← Dashboard</a>
      <p class="eyebrow">Admin</p>
      <h1>Collections</h1>

      <form class="card form" (ngSubmit)="save()">
        <h3>{{ editing() ? 'Edit collection' : 'Add collection' }}</h3>

        <label for="name">Name</label>
        <input id="name" name="name" [(ngModel)]="f.name" required>

        <label for="tagline">Short tagline</label>
        <input id="tagline" name="tagline" [(ngModel)]="f.tagline">

        <label for="desc">Description</label>
        <textarea id="desc" name="desc" rows="3" [(ngModel)]="f.description"></textarea>

        <label for="photo">Cover photo</label>
        <input id="photo" name="photo" [(ngModel)]="f.photo" (ngModelChange)="previewFailed.set(false)"
               placeholder="Paste the photo link from Google Drive">
        <ol class="help">
          <li>In Google Drive, right-click the photo → <b>Share</b> → add
            <b>drive-reader&#64;majesticmiles.iam.gserviceaccount.com</b> as Viewer.</li>
          <li>Right-click it again → <b>Share → Copy link</b>, and paste it above.</li>
          <li>Wait for the preview below, then save. A wide (landscape) photo works best.</li>
        </ol>

        <p class="err" *ngIf="photo().error">{{ photo().error }}</p>
        <ng-container *ngIf="preview() as src">
          <img class="preview" [src]="src" alt="Cover preview" [hidden]="previewFailed()"
               (error)="previewFailed.set(true)" (load)="previewFailed.set(false)">
          <p class="err" *ngIf="previewFailed()">The photo could not be loaded. Check that it is shared with the address above.</p>
        </ng-container>

        <div class="btns">
          <button class="btn btn-primary" type="submit" [disabled]="busy()">{{ editing() ? 'Save changes' : 'Add collection' }}</button>
          <button class="btn btn-ghost" type="button" *ngIf="editing()" (click)="reset()">Cancel</button>
        </div>
        <p class="err" *ngIf="error()">{{ error() }}</p>
        <p class="ok" *ngIf="notice()">{{ notice() }}</p>
      </form>

      <p class="muted">Use the arrows to change the order shown on the website.</p>
      <ul class="list">
        <li class="card" *ngFor="let c of items(); let i = index; let last = last">
          <div class="order">
            <button type="button" (click)="move(i, -1)" [disabled]="i === 0 || busy()" [attr.aria-label]="'Move ' + c.name + ' up'">▲</button>
            <button type="button" (click)="move(i, 1)" [disabled]="last || busy()" [attr.aria-label]="'Move ' + c.name + ' down'">▼</button>
          </div>
          <div class="thumb" [style.background-image]="thumb(c)">{{ c.cover_image ? '' : '🏔️' }}</div>
          <div class="name"><strong>{{ c.name }}</strong>
            <small class="muted">{{ c.trip_count }} {{ c.trip_count === 1 ? 'trip' : 'trips' }}{{ c.cover_image ? '' : ' · no cover photo' }}</small></div>
          <button type="button" class="link" (click)="edit(c)">Edit</button>
          <button type="button" class="link danger" (click)="remove(c)" [disabled]="c.trip_count > 0"
                  [title]="c.trip_count ? 'Move its trips to another collection first' : 'Delete'">Delete</button>
        </li>
      </ul>
    </section>
  `,
  styles: [`
    .section.container { padding-left: 20px; padding-right: 20px; }
    .back { display: inline-block; margin-bottom: 10px; }
    .form { padding: 22px; margin: 18px 0 28px; max-width: 720px; }
    .help { font-size: .85rem; color: var(--slate); margin: -8px 0 14px; padding-left: 18px; overflow-wrap: anywhere; }
    .preview { width: 100%; max-height: 240px; object-fit: cover; border-radius: 12px; margin-bottom: 14px; }
    .btns { display: flex; gap: 10px; }
    .err { color: #b3372f; font-size: .9rem; margin-top: 8px; }
    .ok { color: #1f7a45; margin-top: 8px; }
    .list { list-style: none; padding: 0; display: grid; gap: 10px; max-width: 720px; }
    .list li { display: flex; align-items: center; gap: 14px; padding: 10px 14px; }
    .order { display: grid; gap: 4px; }
    .order button { border: 1px solid var(--line); background: #fff; border-radius: 6px; cursor: pointer; padding: 2px 8px; }
    .order button:disabled, .link:disabled { opacity: .35; cursor: not-allowed; }
    .thumb { width: 72px; height: 52px; border-radius: 8px; background: var(--line) center/cover; display: grid; place-items: center; flex-shrink: 0; }
    .name { flex: 1; min-width: 0; } .name strong, .name small { display: block; }
    .link { background: none; border: 0; color: var(--pine); font: inherit; font-weight: 600; cursor: pointer; }
    .link.danger { color: #b3372f; }
  `]
})
export class CollectionsAdminComponent implements OnInit {
  private api = inject(ApiService);
  items = signal<AdminCollection[]>([]);
  editing = signal<string | null>(null);
  busy = signal(false);
  error = signal('');
  notice = signal('');
  previewFailed = signal(false);
  f = this.blank();

  private blank() { return { name: '', tagline: '', description: '', photo: '' }; }
  photo() { return parsePhotoLink(this.f.photo); }
  preview() { return imageUrl(this.photo().value); }
  thumb(c: Collection) { const u = imageUrl(c.cover_image); return u ? `url("${u}")` : null; }

  ngOnInit() { this.load(); }

  load() {
    this.api.adminGetCollections().subscribe({
      next: c => this.items.set(c),
      error: e => this.error.set(this.message(e, 'Could not load collections.'))
    });
  }

  edit(c: AdminCollection) {
    this.editing.set(c.id);
    this.f = { name: c.name, tagline: c.tagline || '', description: c.description || '', photo: c.cover_image || '' };
    this.error.set(''); this.notice.set(''); this.previewFailed.set(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  reset() { this.editing.set(null); this.f = this.blank(); this.error.set(''); this.previewFailed.set(false); }

  save() {
    this.error.set(''); this.notice.set('');
    const photo = this.photo();
    if (!this.f.name.trim()) { this.error.set('Name is required.'); return; }
    if (photo.error) { this.error.set(photo.error); return; }

    const body = { name: this.f.name, tagline: this.f.tagline, description: this.f.description, cover_image: photo.value };
    const id = this.editing();
    this.busy.set(true);
    (id ? this.api.adminUpdateCollection(id, body) : this.api.adminCreateCollection(body)).subscribe({
      next: () => { this.busy.set(false); this.reset(); this.notice.set('✅ Saved.'); this.load(); },
      error: e => { this.busy.set(false); this.error.set(this.message(e, 'Could not save.')); }
    });
  }

  move(i: number, dir: number) {
    const next = [...this.items()];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    this.items.set(next);
    this.busy.set(true);
    this.api.adminOrderCollections(next.map(c => c.id)).subscribe({
      next: () => this.busy.set(false),
      error: e => { this.busy.set(false); this.error.set(this.message(e, 'Could not save the order.')); this.load(); }
    });
  }

  remove(c: AdminCollection) {
    if (!confirm(`Delete the collection "${c.name}"? This cannot be undone.`)) return;
    this.api.adminDeleteCollection(c.id).subscribe({
      next: () => { if (this.editing() === c.id) this.reset(); this.load(); },
      error: e => this.error.set(this.message(e, 'Could not delete.'))
    });
  }

  private message(e: any, fallback: string) {
    return e?.status === 401 ? 'Your session has expired. Please sign in again.' : e?.error?.error || fallback;
  }
}

import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { SummaryRecordDTO } from '../upload/upload.component';

@Component({
  selector: 'app-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="history-header">
        <div>
          <h2 class="title">Analysis History</h2>
          <p class="subtitle">All previously analysed reports stored in PostgreSQL</p>
        </div>
        <span class="count-badge" *ngIf="records.length">{{ records.length }} record{{ records.length !== 1 ? 's' : '' }}</span>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="state-box">
        <span class="spinner"></span>
        <p>Loading history...</p>
      </div>

      <!-- Empty -->
      <div *ngIf="!loading && records.length === 0" class="state-box empty">
        <div class="empty-icon">🗂️</div>
        <p class="empty-title">No analyses yet</p>
        <p class="empty-sub">Upload your first financial document to get started.</p>
      </div>

      <!-- List -->
      <div *ngIf="!loading && records.length > 0" class="record-list">
        <div *ngFor="let r of records" class="record-card" (click)="open.emit(r)">
          <div class="record-left">
            <div class="file-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#818cf8" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div>
              <p class="record-name">{{ r.fileName }}</p>
              <p class="record-date">{{ r.createdAt | date:'MMM d, y · h:mm a' }}</p>
            </div>
          </div>
          <div class="record-preview">{{ r.executive_summary | slice:0:120 }}{{ r.executive_summary.length > 120 ? '…' : '' }}</div>
          <div class="record-meta">
            <span class="pill pill-blue">{{ r.key_metrics.length }} metrics</span>
            <span class="pill pill-red">{{ r.risk_factors.length }} risks</span>
            <span class="pill pill-yellow">{{ r.actionable_insights.length }} insights</span>
          </div>
          <div class="record-arrow">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 860px; margin: 0 auto; }
    .history-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 2rem; }
    .title { font-size: 1.9rem; font-weight: 800; color: #f1f5f9; letter-spacing: -0.04em; }
    .subtitle { color: #64748b; font-size: 0.875rem; margin-top: 0.25rem; }
    .count-badge { background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.3); color: #818cf8; font-size: 0.78rem; font-weight: 700; padding: 0.25rem 0.75rem; border-radius: 100px; white-space: nowrap; margin-top: 0.25rem; }

    /* State boxes */
    .state-box { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.75rem; padding: 4rem 2rem; color: #64748b; }
    .spinner { width: 28px; height: 28px; border-radius: 50%; border: 3px solid rgba(99,102,241,0.2); border-top-color: #6366f1; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .empty-icon { font-size: 2.5rem; }
    .empty-title { font-size: 1rem; font-weight: 600; color: #94a3b8; }
    .empty-sub { font-size: 0.85rem; color: #475569; }

    /* Record list */
    .record-list { display: flex; flex-direction: column; gap: 0.75rem; }
    .record-card {
      background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07);
      border-radius: 14px; padding: 1.25rem 1.5rem;
      cursor: pointer; transition: all 0.2s;
      display: grid; grid-template-columns: auto 1fr auto auto;
      align-items: center; gap: 1.25rem;
      animation: fadeUp 0.3s ease both;
    }
    @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
    .record-card:hover { background: rgba(255,255,255,0.07); border-color: rgba(99,102,241,0.3); transform: translateY(-1px); }

    .record-left { display: flex; align-items: center; gap: 0.85rem; min-width: 200px; }
    .file-icon { width: 40px; height: 40px; border-radius: 10px; background: rgba(99,102,241,0.12); flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .record-name { font-size: 0.875rem; font-weight: 600; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 160px; }
    .record-date { font-size: 0.75rem; color: #475569; margin-top: 2px; }

    .record-preview { font-size: 0.8rem; color: #64748b; line-height: 1.5; }

    .record-meta { display: flex; gap: 0.4rem; flex-shrink: 0; }
    .pill { font-size: 0.7rem; font-weight: 600; padding: 2px 8px; border-radius: 100px; white-space: nowrap; }
    .pill-blue   { background: rgba(99,102,241,0.12); color: #818cf8; }
    .pill-red    { background: rgba(239,68,68,0.12);  color: #f87171; }
    .pill-yellow { background: rgba(251,191,36,0.12); color: #fbbf24; }

    .record-arrow { color: #334155; flex-shrink: 0; transition: color 0.2s; }
    .record-card:hover .record-arrow { color: #818cf8; }
  `]
})
export class HistoryComponent implements OnInit {
  @Output() open = new EventEmitter<SummaryRecordDTO>();

  records: SummaryRecordDTO[] = [];
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<SummaryRecordDTO[]>('http://localhost:8080/api/summaries').subscribe({
      next: (data) => { this.records = data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }
}

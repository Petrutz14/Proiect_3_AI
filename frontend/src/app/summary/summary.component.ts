import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SummaryRecordDTO } from '../upload/upload.component';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="result-header">
        <div class="result-badge">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <polyline points="20 6 9 17 4 12"/>
          </svg>
          Analysis complete
        </div>
        <h2 class="result-title">{{ summary.fileName }}</h2>
        <p class="result-sub">{{ summary.createdAt | date:'MMMM d, y · h:mm a' }} · qwen2.5-coder:7b via Ollama</p>
        <div class="header-actions">
          <button class="action-btn" (click)="reset.emit()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/>
            </svg>
            New analysis
          </button>
          <button class="action-btn action-btn-secondary" (click)="goHistory.emit()">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z"/><polyline points="12 6 12 12 16 14"/>
            </svg>
            View history
          </button>
        </div>
      </div>

      <div class="card card-executive">
        <div class="card-header">
          <div class="card-icon" style="background:rgba(99,102,241,0.15);color:#818cf8">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>
            </svg>
          </div>
          <h3 class="card-title">Executive Summary</h3>
        </div>
        <p class="executive-text">{{ summary.executive_summary }}</p>
      </div>

      <div class="grid">
        <div class="card card-metrics">
          <div class="card-header">
            <div class="card-icon" style="background:rgba(34,197,94,0.12);color:#4ade80">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <h3 class="card-title">Key Metrics</h3>
            <span class="badge badge-green">{{ summary.key_metrics.length }}</span>
          </div>
          <ul class="item-list">
            <li *ngFor="let m of summary.key_metrics" class="item">
              <span class="item-dot" style="background:#4ade80"></span>{{ m }}
            </li>
          </ul>
        </div>

        <div class="card card-risks">
          <div class="card-header">
            <div class="card-icon" style="background:rgba(239,68,68,0.12);color:#f87171">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <h3 class="card-title">Risk Factors</h3>
            <span class="badge badge-red">{{ summary.risk_factors.length }}</span>
          </div>
          <ul class="item-list">
            <li *ngFor="let r of summary.risk_factors" class="item">
              <span class="item-dot" style="background:#f87171"></span>{{ r }}
            </li>
          </ul>
        </div>

        <div class="card card-insights" style="grid-column: 1 / -1">
          <div class="card-header">
            <div class="card-icon" style="background:rgba(251,191,36,0.12);color:#fbbf24">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <h3 class="card-title">Actionable Insights</h3>
            <span class="badge badge-yellow">{{ summary.actionable_insights.length }}</span>
          </div>
          <div class="insights-grid">
            <div *ngFor="let ins of summary.actionable_insights; let i = index" class="insight-item">
              <span class="insight-num">{{ i + 1 }}</span>
              <p>{{ ins }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 900px; margin: 0 auto; }
    .result-header { margin-bottom: 2rem; }
    .result-badge { display: inline-flex; align-items: center; gap: 0.4rem; background: rgba(34,197,94,0.12); border: 1px solid rgba(34,197,94,0.25); color: #4ade80; font-size: 0.78rem; font-weight: 600; padding: 0.3rem 0.9rem; border-radius: 100px; margin-bottom: 0.75rem; }
    .result-title { font-size: 1.8rem; font-weight: 800; color: #f1f5f9; letter-spacing: -0.04em; word-break: break-word; }
    .result-sub { color: #64748b; font-size: 0.82rem; margin-top: 0.3rem; }
    .header-actions { display: flex; gap: 0.75rem; margin-top: 1rem; }
    .action-btn { display: inline-flex; align-items: center; gap: 0.4rem; padding: 0.5rem 1rem; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #94a3b8; border-radius: 8px; cursor: pointer; font-size: 0.82rem; font-weight: 500; transition: all 0.2s; }
    .action-btn:hover { background: rgba(255,255,255,0.09); color: #e2e8f0; }
    .action-btn-secondary { border-color: rgba(99,102,241,0.3); color: #818cf8; }
    .action-btn-secondary:hover { background: rgba(99,102,241,0.1); }
    .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 1.5rem; margin-bottom: 1.25rem; animation: fadeUp 0.4s ease both; }
    @keyframes fadeUp { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }
    .card-executive { animation-delay: 0.05s; } .card-metrics { animation-delay: 0.1s; } .card-risks { animation-delay: 0.15s; } .card-insights { animation-delay: 0.2s; }
    .card-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; }
    .card-icon { width: 36px; height: 36px; border-radius: 9px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; }
    .card-title { font-size: 0.95rem; font-weight: 700; color: #e2e8f0; flex: 1; }
    .badge { font-size: 0.72rem; font-weight: 700; padding: 2px 8px; border-radius: 100px; }
    .badge-green { background: rgba(34,197,94,0.15); color: #4ade80; }
    .badge-red   { background: rgba(239,68,68,0.15); color: #f87171; }
    .badge-yellow{ background: rgba(251,191,36,0.15); color: #fbbf24; }
    .executive-text { color: #cbd5e1; line-height: 1.75; font-size: 0.97rem; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
    .item-list { list-style: none; display: flex; flex-direction: column; gap: 0.5rem; }
    .item { display: flex; align-items: flex-start; gap: 0.6rem; color: #cbd5e1; font-size: 0.875rem; line-height: 1.5; }
    .item-dot { width: 7px; height: 7px; border-radius: 50%; flex-shrink: 0; margin-top: 6px; }
    .insights-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 0.9rem; }
    .insight-item { display: flex; gap: 0.75rem; align-items: flex-start; background: rgba(251,191,36,0.05); border: 1px solid rgba(251,191,36,0.1); border-radius: 10px; padding: 0.85rem; }
    .insight-num { width: 22px; height: 22px; border-radius: 6px; flex-shrink: 0; background: rgba(251,191,36,0.15); color: #fbbf24; font-size: 0.72rem; font-weight: 700; display: flex; align-items: center; justify-content: center; }
    .insight-item p { color: #cbd5e1; font-size: 0.85rem; line-height: 1.5; }
  `]
})
export class SummaryComponent {
  @Input() summary!: SummaryRecordDTO;
  @Output() reset = new EventEmitter<void>();
  @Output() goHistory = new EventEmitter<void>();
}

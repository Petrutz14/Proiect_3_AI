import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UploadComponent, SummaryRecordDTO } from './upload/upload.component';
import { SummaryComponent } from './summary/summary.component';
import { HistoryComponent } from './history/history.component';

type View = 'upload' | 'history' | 'summary';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, UploadComponent, SummaryComponent, HistoryComponent],
  template: `
    <div class="shell">
      <nav class="navbar">
        <div class="nav-brand">
          <span class="nav-icon">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
            </svg>
          </span>
          <span class="nav-title">FinSight <span class="nav-badge">AI</span></span>
        </div>

        <div class="nav-tabs">
          <button class="nav-tab" [class.active]="view === 'upload'" (click)="setView('upload')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            Analyze
          </button>
          <button class="nav-tab" [class.active]="view === 'history'" (click)="setView('history')">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a10 10 0 1 0 0 20A10 10 0 0 0 12 2z"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            History
          </button>
        </div>

        <span class="nav-model">
          <span class="dot"></span>
          qwen2.5-coder:7b · Ollama
        </span>
      </nav>

      <main class="main">
        <app-upload    *ngIf="view === 'upload'"  (summaryReady)="onSummary($event)"></app-upload>
        <app-history   *ngIf="view === 'history'" (open)="openFromHistory($event)"></app-history>
        <app-summary   *ngIf="view === 'summary'" [summary]="activeSummary!"
                       (reset)="setView('upload')" (goHistory)="setView('history')"></app-summary>
      </main>
    </div>
  `,
  styles: [`
    .shell { min-height: 100vh; display: flex; flex-direction: column; }

    .navbar { display: flex; align-items: center; justify-content: space-between; padding: 0 2rem; height: 60px; background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.07); backdrop-filter: blur(10px); position: sticky; top: 0; z-index: 100; }
    .nav-brand { display: flex; align-items: center; gap: 0.6rem; }
    .nav-icon { width: 34px; height: 34px; border-radius: 8px; background: linear-gradient(135deg, #6366f1, #8b5cf6); display: flex; align-items: center; justify-content: center; color: white; }
    .nav-title { font-size: 1.1rem; font-weight: 700; color: #f1f5f9; letter-spacing: -0.02em; }
    .nav-badge { font-size: 0.65rem; font-weight: 700; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 1px 6px; border-radius: 4px; vertical-align: middle; margin-left: 4px; }

    .nav-tabs { display: flex; gap: 0.25rem; background: rgba(255,255,255,0.05); border-radius: 10px; padding: 3px; }
    .nav-tab { display: flex; align-items: center; gap: 0.4rem; padding: 0.4rem 1rem; border: none; background: transparent; color: #64748b; font-size: 0.85rem; font-weight: 500; border-radius: 7px; cursor: pointer; transition: all 0.2s; font-family: inherit; }
    .nav-tab:hover { color: #94a3b8; }
    .nav-tab.active { background: rgba(99,102,241,0.2); color: #a5b4fc; }

    .nav-model { font-size: 0.78rem; color: #64748b; display: flex; align-items: center; gap: 0.4rem; }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 6px #22c55e; animation: pulse 2s infinite; }
    @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }

    .main { flex: 1; padding: 2.5rem 1rem; }
  `]
})
export class AppComponent {
  view: View = 'upload';
  activeSummary: SummaryRecordDTO | null = null;

  setView(v: View) { this.view = v; }

  onSummary(r: SummaryRecordDTO) {
    this.activeSummary = r;
    this.view = 'summary';
  }

  openFromHistory(r: SummaryRecordDTO) {
    this.activeSummary = r;
    this.view = 'summary';
  }
}

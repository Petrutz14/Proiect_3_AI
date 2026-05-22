import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

export interface SummaryRecordDTO {
  id: number;
  fileName: string;
  createdAt: string;
  executive_summary: string;
  key_metrics: string[];
  risk_factors: string[];
  actionable_insights: string[];
}

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="hero">
        <div class="hero-glow"></div>
        <h1 class="hero-title">Financial Report<br><span class="gradient-text">AI Summarizer</span></h1>
        <p class="hero-sub">Drop any annual report, balance sheet or earnings release — get instant structured insights powered by a local LLM.</p>
      </div>

      <div class="card">
        <div class="drop-zone"
             [class.dragging]="isDragging"
             [class.has-file]="!!selectedFile"
             (dragover)="onDragOver($event)"
             (dragleave)="isDragging = false"
             (drop)="onDrop($event)">

          <div *ngIf="!selectedFile" class="drop-idle">
            <div class="drop-icon-wrap">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="12" y1="18" x2="12" y2="12"/>
                <line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
            </div>
            <p class="drop-label">Drag &amp; drop your PDF here</p>
            <p class="drop-or">or</p>
            <label class="browse-btn">
              Browse file
              <input type="file" accept=".pdf" (change)="onFileSelected($event)" hidden>
            </label>
            <p class="drop-hint">Supports PDF up to 50 MB</p>
          </div>

          <div *ngIf="selectedFile" class="file-preview">
            <div class="file-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6366f1" stroke-width="1.5">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <div class="file-info">
              <p class="file-name">{{ selectedFile.name }}</p>
              <p class="file-size">{{ (selectedFile.size / 1024 / 1024).toFixed(2) }} MB</p>
            </div>
            <button class="file-remove" (click)="removeFile()">✕</button>
          </div>
        </div>

        <div *ngIf="loading" class="loading-steps">
          <div class="step" *ngFor="let step of steps; let i = index"
               [class.active]="i === currentStep" [class.done]="i < currentStep">
            <div class="step-dot">
              <span *ngIf="i < currentStep">✓</span>
              <span *ngIf="i === currentStep" class="spinner-dot"></span>
            </div>
            <span class="step-label">{{ step }}</span>
          </div>
        </div>

        <button class="analyze-btn" [disabled]="!selectedFile || loading" (click)="submit()">
          <span *ngIf="!loading">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right:6px;vertical-align:middle">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            Analyze Report
          </span>
          <span *ngIf="loading" class="btn-loading">
            <span class="spinner"></span> Processing...
          </span>
        </button>

        <div *ngIf="errorMessage" class="error-box">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          {{ errorMessage }}
        </div>
      </div>

      <div class="features">
        <div class="feature" *ngFor="let f of features">
          <div class="feature-icon">{{ f.icon }}</div>
          <div>
            <p class="feature-title">{{ f.title }}</p>
            <p class="feature-desc">{{ f.desc }}</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { max-width: 680px; margin: 0 auto; }
    .hero { text-align: center; margin-bottom: 2.5rem; position: relative; }
    .hero-glow { position: absolute; top: -60px; left: 50%; transform: translateX(-50%); width: 400px; height: 300px; background: radial-gradient(ellipse, rgba(99,102,241,0.15) 0%, transparent 70%); pointer-events: none; }
    .hero-title { font-size: 2.8rem; font-weight: 800; line-height: 1.15; color: #f1f5f9; letter-spacing: -0.04em; }
    .gradient-text { background: linear-gradient(135deg, #6366f1, #a78bfa, #38bdf8); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .hero-sub { margin-top: 1rem; color: #94a3b8; font-size: 1rem; line-height: 1.6; max-width: 520px; margin-inline: auto; }
    .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 2rem; backdrop-filter: blur(12px); }
    .drop-zone { border: 2px dashed rgba(99,102,241,0.4); border-radius: 14px; padding: 2.5rem 1.5rem; text-align: center; transition: all 0.25s; cursor: pointer; background: rgba(99,102,241,0.03); }
    .drop-zone.dragging { border-color: #6366f1; background: rgba(99,102,241,0.1); transform: scale(1.01); }
    .drop-zone.has-file { border-style: solid; border-color: rgba(99,102,241,0.5); }
    .drop-icon-wrap { width: 64px; height: 64px; border-radius: 16px; margin: 0 auto 1rem; background: rgba(99,102,241,0.12); display: flex; align-items: center; justify-content: center; color: #818cf8; }
    .drop-label { color: #cbd5e1; font-size: 1rem; font-weight: 500; }
    .drop-or { color: #475569; font-size: 0.85rem; margin: 0.6rem 0; }
    .browse-btn { display: inline-block; padding: 0.5rem 1.4rem; background: rgba(99,102,241,0.15); border: 1px solid rgba(99,102,241,0.4); color: #818cf8; border-radius: 8px; cursor: pointer; font-size: 0.9rem; font-weight: 600; transition: all 0.2s; }
    .browse-btn:hover { background: rgba(99,102,241,0.25); }
    .drop-hint { margin-top: 0.75rem; color: #475569; font-size: 0.78rem; }
    .file-preview { display: flex; align-items: center; gap: 1rem; padding: 0.5rem; }
    .file-icon { width: 48px; height: 48px; border-radius: 10px; flex-shrink: 0; background: rgba(99,102,241,0.12); display: flex; align-items: center; justify-content: center; }
    .file-info { flex: 1; text-align: left; }
    .file-name { font-size: 0.9rem; font-weight: 600; color: #e2e8f0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 360px; }
    .file-size { font-size: 0.78rem; color: #64748b; margin-top: 2px; }
    .file-remove { background: rgba(255,255,255,0.06); border: none; color: #64748b; width: 28px; height: 28px; border-radius: 6px; cursor: pointer; font-size: 0.85rem; transition: all 0.2s; }
    .file-remove:hover { background: rgba(239,68,68,0.15); color: #f87171; }
    .loading-steps { display: flex; justify-content: center; gap: 2rem; margin: 1.5rem 0 0.5rem; }
    .step { display: flex; flex-direction: column; align-items: center; gap: 0.4rem; opacity: 0.35; transition: opacity 0.3s; }
    .step.active, .step.done { opacity: 1; }
    .step-dot { width: 28px; height: 28px; border-radius: 50%; border: 2px solid #334155; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; }
    .step.active .step-dot { border-color: #6366f1; color: #6366f1; }
    .step.done .step-dot { border-color: #22c55e; background: rgba(34,197,94,0.15); color: #22c55e; }
    .step-label { font-size: 0.72rem; color: #94a3b8; white-space: nowrap; }
    .spinner-dot { width: 10px; height: 10px; border-radius: 50%; border: 2px solid transparent; border-top-color: #6366f1; animation: spin 0.7s linear infinite; display: inline-block; }
    .analyze-btn { margin-top: 1.5rem; width: 100%; padding: 0.9rem; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; border: none; border-radius: 12px; font-size: 1rem; font-weight: 700; cursor: pointer; transition: all 0.2s; letter-spacing: -0.01em; box-shadow: 0 4px 24px rgba(99,102,241,0.35); }
    .analyze-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 32px rgba(99,102,241,0.45); }
    .analyze-btn:disabled { opacity: 0.45; cursor: not-allowed; transform: none; box-shadow: none; }
    .btn-loading { display: flex; align-items: center; justify-content: center; gap: 0.5rem; }
    .spinner { width: 16px; height: 16px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); border-top-color: white; animation: spin 0.7s linear infinite; display: inline-block; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .error-box { margin-top: 1rem; padding: 0.75rem 1rem; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.25); border-radius: 10px; color: #fca5a5; font-size: 0.875rem; display: flex; align-items: center; gap: 0.5rem; }
    .features { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-top: 1.5rem; }
    .feature { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 12px; padding: 1rem; display: flex; gap: 0.75rem; align-items: flex-start; }
    .feature-icon { font-size: 1.4rem; flex-shrink: 0; }
    .feature-title { font-size: 0.82rem; font-weight: 600; color: #cbd5e1; }
    .feature-desc { font-size: 0.75rem; color: #64748b; margin-top: 2px; line-height: 1.4; }
  `]
})
export class UploadComponent implements OnDestroy {
  @Output() summaryReady = new EventEmitter<SummaryRecordDTO>();

  selectedFile: File | null = null;
  loading = false;
  isDragging = false;
  errorMessage = '';
  currentStep = 0;

  steps = ['Extracting text', 'Analyzing content', 'Generating insights'];
  features = [
    { icon: '📊', title: 'Key Metrics', desc: 'Revenue, profit, EPS and growth rates extracted automatically' },
    { icon: '⚠️', title: 'Risk Factors', desc: 'Identifies risks and uncertainties from regulatory filings' },
    { icon: '💡', title: 'Insights', desc: 'Actionable takeaways from the document for faster decisions' },
  ];

  private stepInterval: any;
  constructor(private http: HttpClient) {}

  onFileSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files?.length) { this.selectedFile = input.files[0]; this.errorMessage = ''; }
  }
  removeFile() { this.selectedFile = null; this.errorMessage = ''; }
  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragging = true; }
  onDrop(e: DragEvent) {
    e.preventDefault(); this.isDragging = false;
    const file = e.dataTransfer?.files[0];
    if (file?.type === 'application/pdf') { this.selectedFile = file; this.errorMessage = ''; }
    else { this.errorMessage = 'Please drop a valid PDF file.'; }
  }

  submit() {
    if (!this.selectedFile) return;
    this.loading = true; this.currentStep = 0; this.errorMessage = '';
    this.stepInterval = setInterval(() => { if (this.currentStep < this.steps.length - 1) this.currentStep++; }, 4000);
    const formData = new FormData();
    formData.append('file', this.selectedFile);
    this.http.post<SummaryRecordDTO>('http://localhost:8080/api/summarize', formData).subscribe({
      next: (res) => { this.stopLoading(); this.summaryReady.emit(res); },
      error: (err) => { this.stopLoading(); this.errorMessage = err.error?.error ?? 'An unexpected error occurred. Is the backend running?'; }
    });
  }

  private stopLoading() { this.loading = false; clearInterval(this.stepInterval); }
  ngOnDestroy() { clearInterval(this.stepInterval); }
}

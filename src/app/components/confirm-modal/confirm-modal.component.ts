import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ModalService, ConfirmModalOptions } from '../../services/modal.service';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-overlay" *ngIf="isVisible" (click)="onOverlayClick($event)">
      
      <!-- Обычное подтверждение -->
      <div class="modal-container" [class.danger]="options?.type === 'danger'" *ngIf="options?.type !== 'reminder'">
        <div class="modal-header">
          <h3>{{ options?.title || 'Подтверждение' }}</h3>
          <button class="close-btn" (click)="close(false)">×</button>
        </div>
        <div class="modal-body">
          <div class="modal-icon" [class]="getIconClass()">
            <i [class]="getIcon()"></i>
          </div>
          <p>{{ options?.message }}</p>
        </div>
        <div class="modal-footer">
          <button class="btn-cancel" (click)="close(false)">
            {{ options?.cancelText || 'Отмена' }}
          </button>
          <button class="btn-confirm" (click)="close(true)">
            {{ options?.confirmText || 'Да' }}
          </button>
        </div>
      </div>

      <!-- Напоминание о встрече -->
      <div class="modal-container reminder" *ngIf="options?.type === 'reminder'">
        <div class="modal-header reminder-header">
          <div class="reminder-icon">
            <i class="fas fa-bell"></i>
          </div>
          <button class="close-btn" (click)="close(false)">×</button>
        </div>
        <div class="modal-body reminder-body">
          <h3>Напоминание о встрече</h3>
          <div class="reminder-title">{{ options?.title }}</div>
          <div class="reminder-time">
            <i class="far fa-clock"></i> Начинается через 
            <strong>{{ options?.minutesUntil }} {{ getMinutesWord(options?.minutesUntil || 0) }}</strong>
          </div>
          <div class="reminder-start-time">
            {{ formatTime(options?.startTime) }}
          </div>
          <div class="reminder-actions">
            <button class="btn-snooze" (click)="snooze(5)">
              <i class="fas fa-hourglass-half"></i> Напомнить через 5 мин
            </button>
            <button class="btn-close" (click)="close(false)">
              <i class="fas fa-check"></i> Хорошо
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0,0,0,0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      animation: fadeIn 0.2s ease;
    }
    .modal-container {
      background: white;
      border-radius: 24px;
      width: 90%;
      max-width: 400px;
      overflow: hidden;
      animation: slideUp 0.3s ease;
    }
    .modal-container.danger .btn-confirm {
      background: #dc2626;
      border-color: #dc2626;
    }
    .modal-container.danger .modal-icon {
      background: #fee2e2;
      color: #dc2626;
    }
    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    .modal-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: #1e293b;
    }
    .close-btn {
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #94a3b8;
      line-height: 1;
    }
    .close-btn:hover {
      color: #ef4444;
    }
    .modal-body {
      padding: 24px;
      text-align: center;
    }
    .modal-icon {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
      font-size: 24px;
    }
    .modal-icon.warning { background: #fef3c7; color: #f59e0b; }
    .modal-icon.danger { background: #fee2e2; color: #dc2626; }
    .modal-icon.info { background: #e0f2fe; color: #0ea5e9; }
    .modal-icon.success { background: #d1fae5; color: #10b981; }
    .modal-body p {
      margin: 0;
      font-size: 16px;
      color: #475569;
      line-height: 1.5;
    }
    .modal-footer {
      display: flex;
      gap: 12px;
      padding: 16px 24px 24px;
      border-top: 1px solid #e2e8f0;
    }
    .btn-cancel, .btn-confirm {
      flex: 1;
      padding: 10px;
      border-radius: 30px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-cancel {
      background: white;
      border: 1px solid #cbd5e1;
      color: #475569;
    }
    .btn-confirm {
      background: #1e4a6e;
      border: none;
      color: white;
    }
    .btn-confirm:hover {
      background: #2c7da0;
    }
    
    /* ========== СТИЛИ ДЛЯ НАПОМИНАНИЯ ========== */
    .modal-container.reminder {
      max-width: 360px;
      border-radius: 28px;
    }
    .reminder-header {
      text-align: center;
      padding: 30px 24px 0;
      border-bottom: none;
      justify-content: center;
      position: relative;
    }
    .reminder-header .close-btn {
      position: absolute;
      right: 16px;
      top: 16px;
    }
    .reminder-icon {
      width: 64px;
      height: 64px;
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto;
    }
    .reminder-icon i {
      font-size: 28px;
      color: white;
    }
    .reminder-body {
      text-align: center;
      padding: 16px 24px 24px;
    }
    .reminder-body h3 {
      font-size: 20px;
      margin-bottom: 16px;
      color: #1e293b;
      font-weight: 600;
    }
    .reminder-title {
      font-size: 18px;
      font-weight: 600;
      color: #2c7da0;
      margin-bottom: 12px;
    }
    .reminder-time {
      font-size: 15px;
      color: #475569;
      margin-bottom: 8px;
    }
    .reminder-start-time {
      font-size: 24px;
      font-weight: 700;
      color: #1e4a6e;
      margin-bottom: 24px;
    }
    .reminder-actions {
      display: flex;
      gap: 12px;
    }
    .btn-snooze, .btn-close {
      flex: 1;
      padding: 10px;
      border-radius: 30px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn-snooze {
      background: white;
      border: 1px solid #cbd5e1;
      color: #475569;
    }
    .btn-snooze:hover {
      background: #f1f5f9;
    }
    .btn-close {
      background: #1e4a6e;
      border: none;
      color: white;
    }
    .btn-close:hover {
      background: #2c7da0;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideUp {
      from { transform: translateY(30px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `]
})
export class ConfirmModalComponent implements OnDestroy {
  isVisible = false;
  options: ConfirmModalOptions | null = null;
  private subscription: Subscription;

  constructor(private modalService: ModalService) {
    this.subscription = this.modalService.confirm$.subscribe(options => {
      this.options = options;
      this.isVisible = true;
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  close(result: boolean) {
    this.isVisible = false;
    this.modalService.respond(result);
  }

  onOverlayClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close(false);
    }
  }

  snooze(minutes: number) {
    this.close(false);
    if (this.options?.onSnooze) {
      this.options.onSnooze(minutes);
    }
  }

  formatTime(date: Date | undefined): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  }

  getMinutesWord(minutes: number): string {
    if (minutes % 10 === 1 && minutes % 100 !== 11) return 'минуту';
    if ([2, 3, 4].includes(minutes % 10) && ![12, 13, 14].includes(minutes % 100)) return 'минуты';
    return 'минут';
  }

  getIcon(): string {
    switch(this.options?.type) {
      case 'danger': return 'fas fa-trash-alt';
      case 'warning': return 'fas fa-exclamation-triangle';
      case 'success': return 'fas fa-check-circle';
      default: return 'fas fa-question-circle';
    }
  }

  getIconClass(): string {
    return this.options?.type || 'info';
  }
}
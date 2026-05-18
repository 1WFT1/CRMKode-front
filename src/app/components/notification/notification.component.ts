import { Component, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { NotificationService, Notification } from '../../services/notification.service';

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="notification-container">
      <div *ngFor="let notif of notifications" 
           class="notification {{ notif.type }}"
           [style.animationDuration]="(notif.duration || 3000) + 'ms'">
        <div class="notification-content">
          <i [class]="getIcon(notif.type)"></i>
          <span>{{ notif.message }}</span>
        </div>
        <button class="close-btn" (click)="removeNotification(notif)">×</button>
      </div>
    </div>
  `,
  styles: [`
    .notification-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 10000;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .notification {
      min-width: 280px;
      max-width: 400px;
      padding: 12px 16px;
      border-radius: 12px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      animation: slideIn 0.3s ease, fadeOut 0.3s ease forwards;
      animation-delay: 0s, var(--delay, 3s);
    }
    .notification.success { background: #d1fae5; color: #065f46; border-left: 4px solid #10b981; }
    .notification.error { background: #fee2e2; color: #991b1b; border-left: 4px solid #dc2626; }
    .notification.warning { background: #fef3c7; color: #92400e; border-left: 4px solid #f59e0b; }
    .notification.info { background: #e0f2fe; color: #0369a1; border-left: 4px solid #0ea5e9; }
    .notification-content { display: flex; align-items: center; gap: 10px; }
    .close-btn {
      background: none;
      border: none;
      font-size: 18px;
      cursor: pointer;
      color: inherit;
      opacity: 0.6;
    }
    @keyframes slideIn {
      from { transform: translateX(100%); opacity: 0; }
      to { transform: translateX(0); opacity: 1; }
    }
    @keyframes fadeOut {
      to { opacity: 0; transform: translateX(100%); }
    }
  `]
})
export class NotificationComponent implements OnDestroy {
  notifications: (Notification & { id: number })[] = [];
  private subscription: Subscription;
  private nextId = 0;

  constructor(private notificationService: NotificationService) {
    this.subscription = this.notificationService.notifications$.subscribe(notif => {
      const id = this.nextId++;
      this.notifications.push({ ...notif, id });
      setTimeout(() => this.removeNotificationById(id), notif.duration || 3000);
    });
  }

  ngOnDestroy() {
    this.subscription.unsubscribe();
  }

  getIcon(type: string): string {
    switch(type) {
      case 'success': return 'fas fa-check-circle';
      case 'error': return 'fas fa-exclamation-circle';
      case 'warning': return 'fas fa-exclamation-triangle';
      default: return 'fas fa-info-circle';
    }
  }

  removeNotification(notif: any) {
    this.notifications = this.notifications.filter(n => n.id !== notif.id);
  }

  private removeNotificationById(id: number) {
    this.notifications = this.notifications.filter(n => n.id !== id);
  }
}
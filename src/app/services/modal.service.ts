import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

export interface ConfirmModalOptions {
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info' | 'success' | 'reminder';
  // Дополнительные поля для напоминаний
  minutesUntil?: number;
  startTime?: Date;
  onSnooze?: (minutes: number) => void;
}

@Injectable({
  providedIn: 'root'
})
export class ModalService {
  private confirmSubject = new Subject<ConfirmModalOptions>();
  private confirmResponseSubject = new Subject<boolean>();
  
  confirm$ = this.confirmSubject.asObservable();
  confirmResponse$ = this.confirmResponseSubject.asObservable();

  confirm(options: ConfirmModalOptions): Promise<boolean> {
    this.confirmSubject.next(options);
    return new Promise((resolve) => {
      const subscription = this.confirmResponse$.subscribe(result => {
        resolve(result);
        subscription.unsubscribe();
      });
    });
  }

  respond(result: boolean) {
    this.confirmResponseSubject.next(result);
  }
}
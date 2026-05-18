import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Deal } from '../models/deal.model';
import { FollowUpTask } from '../models/task.model';
import { ManagerStats, ManagerDeal, ManagerTask, ManagerMeeting } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class ManagerService {
  private apiUrl = 'https://localhost:7163/api';

  constructor(private http: HttpClient) {}

  getDeals(): Observable<Deal[]> {
    return this.http.get<Deal[]>(`${this.apiUrl}/Deals`);
  }

  getTasks(): Observable<FollowUpTask[]> {
    return this.http.get<FollowUpTask[]>(`${this.apiUrl}/Tasks/my`);
  }

  getStats(): Observable<ManagerStats> {
    return this.http.get<ManagerStats>(`${this.apiUrl}/Analytics/manager-stats`);
  }

  getStatusClass(statusName: string): string {
    const statusMap: { [key: string]: string } = {
      'Новый лид': 'status-new',
      'В работе': 'status-work',
      'КП отправлено': 'status-work',
      'Переговоры': 'status-work',
      'Счёт выставлен': 'status-work',
      'Сделка закрыта (успех)': 'status-success',
      'Сделка закрыта (проигрыш)': 'status-lost'
    };
    return statusMap[statusName] || 'status-default';
  }

  formatAmount(amount: number | null): string {
    if (!amount) return '0 ₽';
    return new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
  }

  formatDate(date: Date | string): string {
    const d = new Date(date);
    return d.toLocaleDateString('ru-RU');
  }

  getWeekDays(): string[] {
    return ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];
  }

  getCurrentMonthDays(): number[] {
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];
    for (let i = firstDay.getDate(); i <= lastDay.getDate(); i++) {
      days.push(i);
    }
    return days;
  }

  getBusyDays(meetings: ManagerMeeting[]): number[] {
    return meetings.map(m => new Date(m.date).getDate());
  }
}
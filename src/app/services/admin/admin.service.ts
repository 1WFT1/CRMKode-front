import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../models/admin/user.models';
import { AuditLog } from '../../models/admin/auditlog.models';
import { EmailSettings } from '../../models/admin/emailsettings.moidel';
import { EmailMessage } from '../../models/admin/emailmessage.model';


@Injectable({
  providedIn: 'root'
})
export class AdminService {
  //private apiUrl = 'https://localhost:7163/api';
  private apiUrl = 'http://192.168.0.115:5000/api';
  

  constructor(private http: HttpClient) {}

    // ========== ПОЛЬЗОВАТЕЛИ ==========
    getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/Admin/users`);
    }

    createUser(user: any): Observable<any> {
    console.log('createUser вызван с данными:', user);
    return this.http.post(`${this.apiUrl}/Admin/users`, user);
    }

    updateUser(id: number, user: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/Admin/users/${id}`, user);
    }

    resetPassword(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/Admin/users/${id}/reset-password`, {});
    }

  // ========== СТАТУСЫ ==========
    getStatuses(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/Statuses`);
    }

    createStatus(status: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/Statuses`, status);
    }

    updateStatus(id: number, status: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/Statuses/${id}`, status);
    }

    deleteStatus(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/Statuses/${id}`);
    }

  // ========== ЖУРНАЛ АУДИТА ==========
    getDistinctActionTypes(): Observable<{ value: number; name: string }[]> {
      return this.http.get<{ value: number; name: string }[]>(`${this.apiUrl}/Admin/audit-actions/distinct`);
    }

  getAuditLogs(
    page: number,
    pageSize: number,
    dateFrom?: string,
    dateTo?: string,
    userId?: string,
    actionType?: string
  ): Observable<AuditLog[]> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);
    if (userId) params = params.set('userId', userId);
    if (actionType) params = params.set('actionType', actionType);
    
    return this.http.get<AuditLog[]>(`${this.apiUrl}/Admin/audit-logs`, { params });
  }

    getAuditLogsCount(dateFrom?: string, dateTo?: string, userId?: string, actionType?: string): Observable<number> {
    let params = new HttpParams();
    if (dateFrom) params = params.set('dateFrom', dateFrom);
    if (dateTo) params = params.set('dateTo', dateTo);
    if (userId) params = params.set('userId', userId);
    if (actionType) params = params.set('actionType', actionType);
    
    return this.http.get<number>(`${this.apiUrl}/Admin/audit-logs/count`, { params });
    }

  exportAuditLogs(filters?: any): Observable<Blob> {
    let params = new HttpParams();
    if (filters) {
      if (filters.dateFrom) params = params.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) params = params.set('dateTo', filters.dateTo);
      if (filters.userId) params = params.set('userId', filters.userId);
      if (filters.actionType) params = params.set('actionType', filters.actionType);
    }
    return this.http.get(`${this.apiUrl}/Admin/audit-logs/export`, { params, responseType: 'blob' });
  }

  // ========== ПОЧТОВЫЙ ПАРСЕР ==========
  getEmailSettings(): Observable<any> {
    const timestamp = new Date().getTime();
    return this.http.get(`${this.apiUrl}/EmailSettings?_=${timestamp}`);
  }

  updateEmailSettings(settings: EmailSettings): Observable<any> {
    return this.http.put(`${this.apiUrl}/EmailSettings`, settings);
  }

  testEmailConnection(settings: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/EmailSettings/test`, settings);
  }

  getUnprocessedEmails(): Observable<EmailMessage[]> {
    return this.http.get<EmailMessage[]>(`${this.apiUrl}/Admin/unprocessed-emails`);
  }

  processEmailManually(emailId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/Admin/emails/${emailId}/process`, {});
  }

  deleteEmail(emailId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/Admin/emails/${emailId}`);
  }
}
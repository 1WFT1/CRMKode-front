import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StatusSettings, ForecastSettings } from '../../models/head/settings.model';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private apiUrl = 'https://localhost:7163/api';
  

  constructor(private http: HttpClient) {}

  // Статусы
  getStatuses(): Observable<StatusSettings[]> {
    return this.http.get<StatusSettings[]>(`${this.apiUrl}/Statuses`);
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

  // Настройки прогноза
  getForecastSettings(): Observable<ForecastSettings> {
    return this.http.get<ForecastSettings>(`${this.apiUrl}/Settings/forecast`);
  }

  updateForecastSettings(settings: ForecastSettings): Observable<any> {
    return this.http.put(`${this.apiUrl}/Settings/forecast`, settings);
  }

  // Настройки зависших сделок
  getStalledSettings(): Observable<any> {
    return this.http.get(`${this.apiUrl}/Settings/stalled`);
  }

  updateStalledSettings(settings: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/Settings/stalled`, settings);
  }
}
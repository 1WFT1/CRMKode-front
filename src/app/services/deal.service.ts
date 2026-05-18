import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Deal, CreateDealRequest, UpdateDealRequest, ChangeStatusRequest, DealStatusHistory } from '../models/deal.model';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class DealService {
  private apiUrl = 'https://localhost:7163/api/Deals';

  constructor(private http: HttpClient) {}

getDeals(): Observable<Deal[]> {
  console.log('Запрос к API:', this.apiUrl);
  return this.http.get<Deal[]>(this.apiUrl).pipe(
    catchError(error => {
      console.error('Ошибка API getDeals:', error);
      throw error;
    })
  );
}


  getDeal(id: number): Observable<Deal> {
    return this.http.get<Deal>(`${this.apiUrl}/${id}`);
  }

createDeal(request: CreateDealRequest): Observable<any> {
  console.log('Создание сделки:', request);
  return this.http.post(this.apiUrl, request).pipe(
    catchError(error => {
      console.error('Ошибка API createDeal:', error);
      console.error('Статус:', error.status);
      console.error('Сообщение:', error.message);
      console.error('Детали:', error.error);
      throw error;
    })
  );
}
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>('https://localhost:7163/api/Users');
  }

  updateDeal(id: number, request: UpdateDealRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, request);
  }

  deleteDeal(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  changeStatus(id: number, request: ChangeStatusRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/status`, request);
  }

  getStatusHistory(id: number): Observable<DealStatusHistory[]> {
    return this.http.get<DealStatusHistory[]>(`${this.apiUrl}/${id}/history`);
  }
  getClients(): Observable<any[]> {
    return this.http.get<any[]>('https://localhost:7163/api/Clients');
  }
  
  
  createTestClient(): Observable<any> {
  const testClient = {
    fullName: 'Тестовый клиент ООО "Ромашка"',
    email: 'test@example.com',
    phone: '+7 (999) 123-45-67',
    type: 0
  };
  return this.http.post('https://localhost:7163/api/Clients', testClient);
}
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoginRequest, LoginResponse, RegisterRequest, ChangePasswordRequest } from '../models/auth.model';
import { EncryptionService } from './encryption.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'https://localhost:7163/api/Auth';
  
  constructor(
    private http: HttpClient,
    private encryptionService: EncryptionService
  ) {}

  login(request: LoginRequest): Observable<LoginResponse> {
    console.log('=== LOGIN DEBUG ===');
    console.log('Email:', request.email);
    console.log('Password length:', request.password?.length);
    console.log('Password chars:', request.password?.split('').map(c => c.charCodeAt(0)));
    console.log('Raw password:', request.password);
    
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, request).pipe(
      tap({
        next: (response) => {
          console.log('Login SUCCESS:', response);
          if (response.token) {
            localStorage.setItem('token', response.token);
            localStorage.setItem('user', JSON.stringify(response));
          }
        },
        error: (error) => {
          console.error('Login ERROR:', error);
          console.error('Error status:', error.status);
          console.error('Error message:', error.message);
          console.error('Error response:', error.error);
        }
      })
    );
  }

  logout(): Observable<any> {
    // Очищаем localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear(); // Очищаем sessionStorage на всякий случай
    
    // Пробуем отправить запрос на сервер (если он не работает, просто возвращаем успех)
    return this.http.post(`${this.apiUrl}/logout`, {}).pipe(
      tap({
        next: () => console.log('Выход выполнен успешно'),
        error: (err) => console.log('Ошибка при выходе, но локальные данные очищены:', err)
      })
    );
  }

  // Упрощённый выход без запроса к серверу
  simpleLogout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.clear();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getUser(): LoginResponse | null {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string {
    return this.getUser()?.role || '';
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FollowUpTask, CreateTaskRequest, CompleteTaskRequest, UpdateTaskRequest } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private apiUrl = 'https://localhost:7163/api/Tasks';

  constructor(private http: HttpClient) {}

  getMyTasks(): Observable<FollowUpTask[]> {
    return this.http.get<FollowUpTask[]>(`${this.apiUrl}/my`);
  }

  getDealTasks(dealId: number): Observable<FollowUpTask[]> {
    return this.http.get<FollowUpTask[]>(`${this.apiUrl}/deal/${dealId}`);
  }

  createTask(request: CreateTaskRequest): Observable<any> {
    return this.http.post(this.apiUrl, request);
  }

  updateTask(id: number, request: UpdateTaskRequest): Observable<any> {
    console.log('Обновление задачи, ID:', id);
    console.log('Данные для обновления:', request);
    return this.http.put(`${this.apiUrl}/${id}`, request);
  }

  completeTask(id: number, request: CompleteTaskRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/complete`, request);
  }
}
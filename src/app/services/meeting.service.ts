import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Meeting, CreateMeetingRequest, UpdateMeetingRequest, MeetingOutcomeRequest, ConfirmMeetingRequest } from '../models/meeting.model';

@Injectable({
  providedIn: 'root'
})
export class MeetingService {
  private apiUrl = 'https://localhost:7163/api/Meetings';

  constructor(private http: HttpClient) {}

  getMyMeetings(): Observable<Meeting[]> {
    return this.http.get<Meeting[]>(`${this.apiUrl}/my`);
  }

  getDealMeetings(dealId: number): Observable<Meeting[]> {
    return this.http.get<Meeting[]>(`${this.apiUrl}/deal/${dealId}`);
  }

  getMeeting(id: number): Observable<Meeting> {
    console.log('MeetingService.getMeeting вызван с ID:', id);
    return this.http.get<Meeting>(`${this.apiUrl}/${id}`);
  }

  createMeeting(request: CreateMeetingRequest): Observable<any> {
    console.log('Создание встречи:', request);
    return this.http.post(this.apiUrl, request);
  }

  updateMeeting(id: number, request: UpdateMeetingRequest): Observable<any> {
    console.log('Обновление встречи, ID:', id);
    console.log('Данные для обновления:', request);
    return this.http.put(`${this.apiUrl}/${id}`, request);
  }

  deleteMeeting(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  updateOutcome(id: number, request: MeetingOutcomeRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/outcome`, request);
  }

  confirmMeeting(id: number, request: ConfirmMeetingRequest): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/confirm`, request);
  }
}
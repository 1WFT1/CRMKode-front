import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GenerateKpRequest, Document } from '../models/document.model';

@Injectable({
  providedIn: 'root'
})
export class DocumentService {
  private apiUrl = 'https://localhost:7163/api/Documents';
  


  constructor(private http: HttpClient) {}

  generateKp(request: GenerateKpRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/generate-kp`, request);
  }

  getDocuments(dealId: number): Observable<Document[]> {
    return this.http.get<Document[]>(`${this.apiUrl}/deal/${dealId}`);
  }

  downloadDocument(id: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${id}/download`, { responseType: 'blob' });
  }

  sendDocument(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/send`, {});
  }
}
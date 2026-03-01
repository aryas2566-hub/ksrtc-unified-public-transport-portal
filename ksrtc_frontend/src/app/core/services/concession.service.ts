import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConcessionService {
  private api = 'http://localhost:8000/api/concessions/';

  constructor(private http: HttpClient) { }

  private getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('access')}`
    });
  }

  apply(data: FormData): Observable<any> {
    return this.http.post(this.api, data, { headers: this.getHeaders() });
  }

  getApplications(): Observable<any> {
    return this.http.get(this.api, { headers: this.getHeaders() });
  }

  update(id: number, data: FormData): Observable<any> {
    return this.http.patch(`${this.api}${id}/`, data, { headers: this.getHeaders() });
  }

  getApplication(id: number): Observable<any> {
    return this.http.get(`${this.api}${id}/`, { headers: this.getHeaders() });
  }

  pay(id: number): Observable<any> {
    return this.http.post(`${this.api}${id}/pay/`, {}, { headers: this.getHeaders() });
  }

  // Admin actions
  getAdminApplications(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}admin/`, { headers: this.getHeaders() });
  }

  getAdminStats(): Observable<any> {
    return this.http.get<any>(`${this.api}admin/stats/`, { headers: this.getHeaders() });
  }

  approve(id: number): Observable<any> {
    return this.http.post(`${this.api}admin/${id}/approve/`, {}, { headers: this.getHeaders() });
  }

  reject(id: number, reason: string = 'No reason provided'): Observable<any> {
    return this.http.post(`${this.api}admin/${id}/reject/`, { reason }, { headers: this.getHeaders() });
  }

  updateRejectionReason(id: number, reason: string): Observable<any> {
    return this.http.post(`${this.api}admin/${id}/update_rejection_reason/`, { reason }, { headers: this.getHeaders() });
  }
}

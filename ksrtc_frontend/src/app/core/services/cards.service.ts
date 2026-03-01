import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CardsService {
  private api = 'http://localhost:8000/api/cards/';

  constructor(private http: HttpClient) { }

  private getHeaders() {
    const token = localStorage.getItem('access');
    return new HttpHeaders().set('Authorization', `Bearer ${token}`);
  }

  getCards(): Observable<any[]> {
    return this.http.get<any[]>(this.api, { headers: this.getHeaders() });
  }

  getCardDetails(id: number): Observable<any> {
    return this.http.get<any>(`${this.api}${id}/`, { headers: this.getHeaders() });
  }

  applyForCard(data: any = {}): Observable<any> {
    return this.http.post<any>(this.api, data, { headers: this.getHeaders() });
  }

  topup(id: number, amount: number): Observable<any> {
    return this.http.post<any>(`${this.api}${id}/topup/`, { amount }, { headers: this.getHeaders() });
  }

  blockCard(id: number): Observable<any> {
    return this.http.post<any>(`${this.api}${id}/block/`, {}, { headers: this.getHeaders() });
  }

  // Admin methods
  getAdminCards(): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}admin/`, { headers: this.getHeaders() });
  }

  getAdminStats(): Observable<any> {
    return this.http.get<any>(`${this.api}admin/stats/`, { headers: this.getHeaders() });
  }

  adminBlockCard(id: number): Observable<any> {
    return this.http.post<any>(`${this.api}admin/${id}/block/`, {}, { headers: this.getHeaders() });
  }

  adminUnblockCard(id: number): Observable<any> {
    return this.http.post<any>(`${this.api}admin/${id}/unblock/`, {}, { headers: this.getHeaders() });
  }
}

import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private api = 'http://localhost:8000/api';
  private loggedIn = new BehaviorSubject<boolean>(!!localStorage.getItem('access'));
  isLoggedIn$ = this.loggedIn.asObservable();

  constructor(private http: HttpClient) { }

  login(data: any) {
    return this.http.post<any>(this.api + '/token/', data).pipe(
      tap(res => {
        localStorage.setItem('access', res.access);
        this.loggedIn.next(true);
      })
    );
  }

  logout() {
    localStorage.removeItem('access');
    this.loggedIn.next(false);
  }

  getProfile() {
    const headers = { 'Authorization': `Bearer ${localStorage.getItem('access')}` };
    return this.http.get<any>(this.api + '/users/profile/', { headers });
  }

  register(data: any) {
    return this.http.post(this.api + '/users/register/', data);
  }

  requestPasswordReset(email: string) {
    return this.http.post(`${this.api}/users/request-reset/`, { email });
  }

  resetPassword(data: any) {
    return this.http.post(`${this.api}/users/reset-password/`, data);
  }

  getBankBalance() {
    const headers = { 'Authorization': `Bearer ${localStorage.getItem('access')}` };
    return this.http.get<any>(this.api + '/users/bank-balance/', { headers });
  }
}

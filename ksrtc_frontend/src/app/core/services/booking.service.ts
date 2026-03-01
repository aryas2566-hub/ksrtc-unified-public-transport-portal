import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
    providedIn: 'root'
})
export class BookingService {
    private apiUrl = 'http://localhost:8000/api/booking/';

    constructor(private http: HttpClient) { }

    private getDeviceId(): string {
        let deviceId = localStorage.getItem('device_id');
        if (!deviceId) {
            deviceId = 'device_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
            localStorage.setItem('device_id', deviceId);
        }
        return deviceId;
    }

    createBooking(bookingData: any): Observable<any> {
        const headers = new HttpHeaders().set('X-Device-ID', this.getDeviceId());
        return this.http.post<any>(`${this.apiUrl}`, bookingData, { headers });
    }

    getBookingHistory(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}`);
    }

    getBookingById(id: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}${id}/`);
    }

    cancelBooking(id: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}${id}/cancel/`, {});
    }

    // Seat Locking Methods
    getSeatStatus(scheduleId: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}locks/status/?scheduleId=${scheduleId}`);
    }

    lockSeat(scheduleId: number, seatNumber: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}locks/lock/`, {
            scheduleId,
            seatNumber,
            sessionId: this.getDeviceId()
        });
    }

    unlockSeat(scheduleId: number, seatNumber: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}locks/unlock/`, {
            scheduleId,
            seatNumber,
            sessionId: this.getDeviceId()
        });
    }

    // Admin methods
    getAdminBookings(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}admin/`);
    }

    getAdminStats(): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}admin/stats/`);
    }

    adminCancelBooking(id: number): Observable<any> {
        return this.http.post(`${this.apiUrl}admin/${id}/cancel_booking/`, {});
    }
}

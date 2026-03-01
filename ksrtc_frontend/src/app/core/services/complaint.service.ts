import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class ComplaintService {
    private apiUrl = 'http://localhost:8000/api/complaints/';

    constructor(private http: HttpClient) { }

    submitComplaint(complaint: any): Observable<any> {
        return this.http.post<any>(this.apiUrl, complaint);
    }

    getComplaints(): Observable<any[]> {
        return this.http.get<any[]>(this.apiUrl);
    }

    blockCardFromComplaint(id: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}${id}/block_card/`, {});
    }

    resolveComplaint(id: number): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}${id}/resolve/`, {});
    }
}

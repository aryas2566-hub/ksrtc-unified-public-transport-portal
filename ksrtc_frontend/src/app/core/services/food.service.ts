import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class FoodService {
    private apiUrl = 'http://localhost:8000/api/food/';

    constructor(private http: HttpClient) { }

    getFoodItems(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}items/`);
    }

    getFoodOrders(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}orders/`);
    }
    createFoodItem(item: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}items/`, item);
    }

    updateFoodItem(id: number, item: any): Observable<any> {
        return this.http.put<any>(`${this.apiUrl}items/${id}/`, item);
    }

    deleteFoodItem(id: number): Observable<any> {
        return this.http.delete<any>(`${this.apiUrl}items/${id}/`);
    }
}

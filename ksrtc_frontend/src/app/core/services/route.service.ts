import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class RoutesService {

  private api = 'http://localhost:8000/api';

  constructor(private http: HttpClient) { }

  /* ================= ROUTES ================= */

  // GET all routes
  getAllRoutes() {
    return this.http.get<any[]>(`${this.api}/routes/`);
  }

  // CREATE route
  createRoute(data: any) {
    return this.http.post(`${this.api}/routes/`, data);
  }

  // UPDATE route
  updateRoute(id: number, data: any) {
    return this.http.put(`${this.api}/routes/${id}/`, data);
  }

  // DELETE route
  deleteRoute(id: number) {
    return this.http.delete(`${this.api}/routes/${id}/`);
  }

  /* ================= BUS ================= */

  // GET all buses
  getAllBuses() {
    return this.http.get<any[]>(`${this.api}/buses/`);
  }

  // CREATE bus
  createBus(data: any) {
    return this.http.post(`${this.api}/buses/`, data);
  }

  // UPDATE bus
  updateBus(id: number, data: any) {
    return this.http.put(`${this.api}/buses/${id}/`, data);
  }

  // DELETE bus
  deleteBus(id: number) {
    return this.http.delete(`${this.api}/buses/${id}/`);
  }

  /* ================= SCHEDULE ================= */

  // GET all schedules
  getAllSchedules() {
    return this.http.get<any[]>(`${this.api}/schedules/`);
  }

  getScheduleById(id: number) {
    return this.http.get<any>(`${this.api}/schedules/${id}/`);
  }

  // CREATE schedule
  createSchedule(data: any) {
    return this.http.post(`${this.api}/schedules/`, data);
  }

  // UPDATE schedule
  updateSchedule(id: number, data: any) {
    return this.http.put(`${this.api}/schedules/${id}/`, data);
  }

  // DELETE schedule
  deleteSchedule(id: number) {
    return this.http.delete(`${this.api}/schedules/${id}/`);
  }

  /* ================= SEARCH ================= */

  // SEARCH buses by source, destination & date
  searchBuses(from: string, to: string, date: string) {
    return this.http.get<any[]>(
      `${this.api}/schedules/search/`,
      { params: { from, to, date } }
    );
  }

  /* ================= REVIEWS ================= */

  // GET reviews for a bus
  getBusReviews(busId: number) {
    return this.http.get<any[]>(
      `${this.api}/buses/${busId}/reviews/`
    );
  }
}



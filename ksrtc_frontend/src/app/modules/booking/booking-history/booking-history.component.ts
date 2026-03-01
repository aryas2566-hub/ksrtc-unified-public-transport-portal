import { Component, OnInit } from '@angular/core';
import { BookingService } from 'src/app/core/services/booking.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-booking-history',
  templateUrl: './booking-history.component.html',
  styleUrls: ['./booking-history.component.css']
})
export class BookingHistoryComponent implements OnInit {

  bookings: any[] = [];
  loading = true;

  constructor(
    private bookingService: BookingService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.fetchBookings();
  }

  rateBus(busId: number): void {
    this.router.navigate(['/complaints'], {
      queryParams: { busId: busId, category: 'REVIEW' }
    });
  }

  fetchBookings(): void {
    this.bookingService.getBookingHistory().subscribe({
      next: (data: any[]) => {
        this.bookings = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  cancelBooking(id: number): void {
    if (confirm('Are you sure you want to cancel this booking?')) {
      this.bookingService.cancelBooking(id).subscribe({
        next: () => {
          alert('Booking cancelled successfully');
          this.fetchBookings();
        },
        error: (err) => {
          alert('Failed to cancel booking');
        }
      });
    }
  }

  getStatusClass(status: string): string {
    return status === 'BOOKED' ? 'status-booked' : 'status-cancelled';
  }

  viewTicket(id: number): void {
    window.open(`/booking/confirmation/${id}`, '_blank');
  }
}

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RoutesService } from 'src/app/core/services/route.service';
import { BookingService } from 'src/app/core/services/booking.service';
import { UserService } from 'src/app/core/services/user.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-routes-list',
  templateUrl: './routes-list.component.html',
  styleUrls: ['./routes-list.component.css']
})
export class RoutesListComponent implements OnInit {

  schedules: any[] = [];
  loading = true;

  // Dynamic UI State
  expandedScheduleId: number | null = null;
  activeTab: 'seats' | 'reviews' | 'amenities' | 'map' | null = null;
  activeReviews: any[] = [];
  loadingReviews = false;

  // Seat Selection State
  currentSeats: any[] = [];
  selectedSeats: any[] = [];

  constructor(
    private routeService: RoutesService,
    private bookingService: BookingService, // Added
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      const from = params['from'];
      const to = params['to'];
      const date = params['date'];

      if (from && to && date) {
        this.routeService.searchBuses(from, to, date).subscribe({
          next: (data) => {
            this.schedules = data;
            this.loading = false;
          },
          error: () => {
            this.schedules = [];
            this.loading = false;
          }
        });
      } else {
        this.routeService.getAllSchedules().subscribe({
          next: (data) => {
            this.schedules = data;
            this.loading = false;
          },
          error: () => {
            this.schedules = [];
            this.loading = false;
          }
        });
      }
    });
  }

  toggleView(scheduleId: number, tab: 'seats' | 'reviews' | 'amenities' | 'map') {
    if (this.expandedScheduleId === scheduleId && this.activeTab === tab) {
      this.expandedScheduleId = null;
      this.activeTab = null;
    } else {
      this.expandedScheduleId = scheduleId;
      this.activeTab = tab;

      if (tab === 'seats') {
        const schedule = this.schedules.find(s => s.id === scheduleId);
        this.fetchSeatStatus(scheduleId, schedule?.bus?.total_seats || 40);
      }

      if (tab === 'reviews') {
        const schedule = this.schedules.find(s => s.id === scheduleId);
        if (schedule && schedule.bus) {
          this.fetchReviews(schedule.bus.id);
        }
      }
    }
  }

  fetchSeatStatus(scheduleId: number, totalSeats: number) {
    this.currentSeats = Array.from({ length: totalSeats }, (_, i) => ({
      id: i + 1,
      selected: false,
      booked: false,
      locked: false // New state
    }));
    this.selectedSeats = [];

    this.bookingService.getSeatStatus(scheduleId).subscribe({
      next: (status) => {
        // Mark booked seats
        status.booked.forEach((seatNum: number) => {
          const seat = this.currentSeats.find(s => s.id === seatNum);
          if (seat) seat.booked = true;
        });

        // Mark locked seats (by others)
        status.locked.forEach((lock: any) => {
          // We could check session_id here to see if it's OUR lock, 
          // but for now let's just mark them as 'booked' or 'locked' to prevent selection.
          // If we want to show 'locked' differently, we can.
          const seat = this.currentSeats.find(s => s.id === lock.seat_number);
          if (seat && !seat.booked) {
            seat.locked = true;
          }
        });
      },
      error: (err) => console.error('Failed to fetch seat status', err)
    });
  }

  toggleSeat(seat: any) {
    if (seat.booked || seat.locked) return;

    if (!this.expandedScheduleId) return;

    if (seat.selected) {
      // Unlock and Deselect
      this.bookingService.unlockSeat(this.expandedScheduleId, seat.id).subscribe(() => {
        seat.selected = false;
        const index = this.selectedSeats.indexOf(seat);
        if (index > -1) this.selectedSeats.splice(index, 1);
      });
    } else {
      // Check limit
      if (this.selectedSeats.length >= 6) {
        alert('You can select maximum 6 seats at a time.');
        return;
      }

      // Attempt Lock
      seat.processing = true; // Optional UI loading state
      this.bookingService.lockSeat(this.expandedScheduleId, seat.id).subscribe({
        next: () => {
          seat.processing = false;
          seat.selected = true;
          this.selectedSeats.push(seat);
        },
        error: (err) => {
          seat.processing = false;
          alert(err.error?.error || 'Failed to select seat. It might be taken.');
          // Refresh status to show the new lock/booking
          this.fetchSeatStatus(this.expandedScheduleId!, this.currentSeats.length);
        }
      });
    }
  }

  proceedToBooking(schedule: any) {
    if (this.selectedSeats.length === 0) {
      alert('Please select at least one seat first');
      return;
    }

    const seatNumbers = this.selectedSeats.map(s => s.id).join(',');

    // Check if logged in first
    this.userService.isLoggedIn$.pipe(take(1)).subscribe(isLoggedIn => {
      if (isLoggedIn) {
        this.router.navigate(['/booking/create'], {
          queryParams: {
            scheduleId: schedule.id,
            seatNumbers: seatNumbers
          }
        });
      } else {
        alert('Please login to continue with booking');
        this.router.navigate(['/login'], {
          queryParams: {
            returnUrl: this.router.url,
            scheduleId: schedule.id,
            seatNumbers: seatNumbers
          }
        });
      }
    });
  }

  fetchReviews(busId: number) {
    this.loadingReviews = true;
    this.routeService.getBusReviews(busId).subscribe({
      next: (data) => {
        this.activeReviews = data;
        this.loadingReviews = false;
      },
      error: () => {
        this.activeReviews = [];
        this.loadingReviews = false;
      }
    });
  }
}

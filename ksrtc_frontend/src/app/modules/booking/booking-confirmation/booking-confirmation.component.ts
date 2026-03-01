import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingService } from 'src/app/core/services/booking.service';

@Component({
    selector: 'app-booking-confirmation',
    templateUrl: './booking-confirmation.component.html',
    styleUrls: ['./booking-confirmation.component.css']
})
export class BookingConfirmationComponent implements OnInit {
    booking: any = null;
    loading = true;
    error = '';

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private bookingService: BookingService
    ) { }

    ngOnInit(): void {
        this.route.params.subscribe(params => {
            const id = params['id'];
            if (id) {
                this.loadBooking(id);
            } else {
                this.router.navigate(['/']);
            }
        });
    }

    loadBooking(id: number) {
        this.loading = true;
        this.bookingService.getBookingById(id).subscribe({
            next: (data) => {
                this.booking = data;
                this.loading = false;
            },
            error: (err) => {
                this.error = 'Failed to load booking details.';
                this.loading = false;
                console.error(err);
            }
        });
    }

    printReceipt() {
        window.print();
    }

    goToBookings() {
        this.router.navigate(['/booking/history']);
    }
}

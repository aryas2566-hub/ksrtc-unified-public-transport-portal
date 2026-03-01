import { Component, OnInit } from '@angular/core';
import { BookingService } from 'src/app/core/services/booking.service';
import { CardsService } from 'src/app/core/services/cards.service';
import { ConcessionService } from 'src/app/core/services/concession.service';
import { forkJoin } from 'rxjs';

@Component({
    selector: 'app-admin-dashboard',
    templateUrl: './admin-dashboard.component.html',
    styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
    stats: any = {
        bookings: null,
        cards: null,
        concessions: null
    };
    loading = true;

    constructor(
        private bookingService: BookingService,
        private cardsService: CardsService,
        private concessionService: ConcessionService
    ) { }

    ngOnInit(): void {
        this.loadAllStats();
    }

    loadAllStats() {
        this.loading = true;
        forkJoin({
            bookings: this.bookingService.getAdminStats(),
            cards: this.cardsService.getAdminStats(),
            concessions: this.concessionService.getAdminStats()
        }).subscribe({
            next: (data) => {
                this.stats = data;
                this.loading = false;
            },
            error: (err) => {
                console.error('Failed to load admin stats', err);
                this.loading = false;
            }
        });
    }
}

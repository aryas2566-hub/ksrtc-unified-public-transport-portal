import { Component, OnInit } from '@angular/core';
import { BookingService } from '../../../core/services/booking.service';
import { RoutesService } from '../../../core/services/route.service';
import { FoodService } from '../../../core/services/food.service';
import { ComplaintService } from '../../../core/services/complaint.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-admin-booking-management',
    templateUrl: './admin-booking-management.component.html',
    styleUrls: ['./admin-booking-management.component.css']
})
export class AdminBookingManagementComponent implements OnInit {
    bookings: any[] = [];
    schedules: any[] = [];
    buses: any[] = [];
    routes: any[] = [];
    foodItems: any[] = [];
    complaints: any[] = [];
    loading = true;
    activeTab: 'bookings' | 'schedules' | 'buses' | 'routes' | 'food' | 'complaints' = 'bookings';

    showForm = false;
    currentEntity: any = {};
    editMode = false;

    constructor(
        private bookingService: BookingService,
        private routesService: RoutesService,
        private foodService: FoodService,
        private complaintService: ComplaintService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadData();
    }

    goToCardManagement(cardNumber: string) {
        this.router.navigate(['/cards/admin'], {
            queryParams: { filter: cardNumber }
        });
    }

    goToConcessionManagement(concessionId: number) {
        this.router.navigate(['/concession/admin'], {
            queryParams: { filter: concessionId }
        });
    }

    loadData() {
        this.loading = true;
        if (this.activeTab === 'bookings') {
            this.bookingService.getAdminBookings().subscribe({
                next: (data) => {
                    this.bookings = data;
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
        } else if (this.activeTab === 'schedules') {
            this.routesService.getAllSchedules().subscribe({
                next: (data) => {
                    this.schedules = data;
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
        } else if (this.activeTab === 'buses') {
            this.routesService.getAllBuses().subscribe({
                next: (data) => {
                    this.buses = data;
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
        } else if (this.activeTab === 'routes') {
            this.routesService.getAllRoutes().subscribe({
                next: (data) => {
                    this.routes = data;
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
        } else if (this.activeTab === 'food') {
            this.foodService.getFoodItems().subscribe({
                next: (data) => {
                    this.foodItems = data;
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
        } else if (this.activeTab === 'complaints') {
            this.complaintService.getComplaints().subscribe({
                next: (data) => {
                    this.complaints = data;
                    this.loading = false;
                },
                error: (err) => {
                    console.error(err);
                    this.loading = false;
                }
            });
        }
    }

    switchTab(tab: 'bookings' | 'schedules' | 'buses' | 'routes' | 'food' | 'complaints') {
        this.activeTab = tab;
        this.showForm = false;
        this.loadData();
    }

    // Form Handlers
    openAddForm() {
        this.currentEntity = {};
        if (this.activeTab === 'food') {
            this.currentEntity.is_available = true;
        }
        this.editMode = false;
        this.showForm = true;
        if (this.activeTab === 'schedules') {
            this.loadBusesAndRoutes();
        }
    }

    openEditForm(entity: any) {
        this.currentEntity = { ...entity };
        this.editMode = true;
        this.showForm = true;
        if (this.activeTab === 'schedules') {
            this.loadBusesAndRoutes();
            // Map IDs for the form
            this.currentEntity.bus = entity.bus?.id || entity.bus;
            this.currentEntity.route = entity.route?.id || entity.route;
        }
    }

    loadBusesAndRoutes() {
        this.routesService.getAllBuses().subscribe(data => this.buses = data);
        this.routesService.getAllRoutes().subscribe(data => this.routes = data);
    }

    closeForm() {
        this.showForm = false;
        this.currentEntity = {};
    }

    saveEntity() {
        const obs = this.getSubmitObservable();
        if (!obs) return;

        obs.subscribe({
            next: () => {
                alert(`${this.editMode ? 'Updated' : 'Added'} successfully`);
                this.closeForm();
                this.loadData();
            },
            error: (err) => {
                console.error(err);
                let errorMessage = `Failed to ${this.editMode ? 'update' : 'add'}`;

                // Try to extract detailed error from backend
                if (err.error) {
                    if (typeof err.error === 'string') {
                        errorMessage += ': ' + err.error;
                    } else if (err.status === 400) {
                        // Extract field-specific errors
                        const details = Object.entries(err.error)
                            .map(([key, value]) => `${key}: ${value}`)
                            .join('\n');
                        errorMessage += '\n\n' + details;
                    }
                }

                alert(errorMessage);
            }
        });
    }

    getSubmitObservable() {
        if (this.activeTab === 'buses') {
            return this.editMode
                ? this.routesService.updateBus(this.currentEntity.id, this.currentEntity)
                : this.routesService.createBus(this.currentEntity);
        } else if (this.activeTab === 'routes') {
            return this.editMode
                ? this.routesService.updateRoute(this.currentEntity.id, this.currentEntity)
                : this.routesService.createRoute(this.currentEntity);
        } else if (this.activeTab === 'schedules') {
            return this.editMode
                ? this.routesService.updateSchedule(this.currentEntity.id, this.currentEntity)
                : this.routesService.createSchedule(this.currentEntity);
        } else if (this.activeTab === 'food') {
            return this.editMode
                ? this.foodService.updateFoodItem(this.currentEntity.id, this.currentEntity)
                : this.foodService.createFoodItem(this.currentEntity);
        }
        return null;
    }

    // Actions
    cancelBooking(id: number) {
        if (confirm('Are you sure you want to cancel this booking?')) {
            this.bookingService.adminCancelBooking(id).subscribe({
                next: () => {
                    alert('Booking cancelled successfully');
                    this.loadData();
                },
                error: (err) => alert('Failed to cancel booking')
            });
        }
    }

    deleteEntity(id: number) {
        if (!confirm(`Are you sure you want to delete this ${this.activeTab.slice(0, -1)}?`)) return;

        let obs;
        if (this.activeTab === 'buses') obs = this.routesService.deleteBus(id);
        else if (this.activeTab === 'routes') obs = this.routesService.deleteRoute(id);
        else if (this.activeTab === 'schedules') obs = this.routesService.deleteSchedule(id);
        else if (this.activeTab === 'food') obs = this.foodService.deleteFoodItem(id);

        if (obs) {
            obs.subscribe({
                next: () => {
                    alert('Deleted successfully');
                    this.loadData();
                },
                error: (err) => alert('Failed to delete')
            });
        }
    }

    blockCard(complaintId: number) {
        if (confirm('Are you sure you want to block this card? This action cannot be undone.')) {
            this.complaintService.blockCardFromComplaint(complaintId).subscribe({
                next: () => {
                    alert('Card blocked successfully');
                    this.loadData();
                },
                error: (err) => alert('Failed to block card: ' + (err.error?.error || 'Unknown error'))
            });
        }
    }

    resolveComplaint(complaintId: number) {
        if (confirm('Mark this complaint as resolved?')) {
            this.complaintService.resolveComplaint(complaintId).subscribe({
                next: () => {
                    alert('Complaint resolved successfully');
                    this.loadData();
                },
                error: (err) => alert('Failed to resolve: ' + (err.error?.error || 'Unknown error'))
            });
        }
    }

    getPassengerDisplay(booking: any): string {
        if (!booking.passengers || booking.passengers.length === 0) {
            return 'Guest';
        }
        if (booking.passengers.length === 1) {
            return booking.passengers[0].name;
        }
        return `${booking.passengers[0].name} +${booking.passengers.length - 1} more`;
    }
}

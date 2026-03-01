import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { CreateBookingComponent } from './create-booking/create-booking.component';
import { BookingHistoryComponent } from './booking-history/booking-history.component';
import { BookingConfirmationComponent } from './booking-confirmation/booking-confirmation.component';
import { AdminBookingManagementComponent } from './admin-booking-management/admin-booking-management.component';
import { AdminGuard } from '../../core/guards/admin.guard';

const routes: Routes = [
  { path: 'create', component: CreateBookingComponent },
  { path: 'history', component: BookingHistoryComponent },
  { path: 'confirmation/:id', component: BookingConfirmationComponent },
  { path: 'admin', component: AdminBookingManagementComponent, canActivate: [AdminGuard] }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BookingRoutingModule { }

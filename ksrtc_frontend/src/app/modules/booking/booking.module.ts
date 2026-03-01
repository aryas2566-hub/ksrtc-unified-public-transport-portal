import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { BookingRoutingModule } from './booking-routing.module';
import { CreateBookingComponent } from './create-booking/create-booking.component';
import { BookingHistoryComponent } from './booking-history/booking-history.component';
import { BookingConfirmationComponent } from './booking-confirmation/booking-confirmation.component';
import { AdminBookingManagementComponent } from './admin-booking-management/admin-booking-management.component';


@NgModule({
  declarations: [
    CreateBookingComponent,
    BookingHistoryComponent,
    BookingConfirmationComponent,
    AdminBookingManagementComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    BookingRoutingModule
  ]
})
export class BookingModule { }

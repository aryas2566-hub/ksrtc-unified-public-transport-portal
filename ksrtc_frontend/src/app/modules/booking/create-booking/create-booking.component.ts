import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { BookingService } from 'src/app/core/services/booking.service';
import { RoutesService } from 'src/app/core/services/route.service';
import { CardsService } from 'src/app/core/services/cards.service';
import { FoodService } from 'src/app/core/services/food.service';


@Component({
  selector: 'app-create-booking',
  templateUrl: './create-booking.component.html',
  styleUrls: ['./create-booking.component.css']
})
export class CreateBookingComponent implements OnInit {

  scheduleId: number | null = null;
  seatNumbers: number[] = [];
  schedule: any = null;
  loading = true;
  bookingInProgress = false;
  bookingStep: number = 1; // 1: Passengers, 2: Food (if applicable), 3: Payment/Summary

  passengers: any[] = [];
  contactPhone: string = '';
  contactEmail: string = '';

  userCard: any = null;
  usePoints: boolean = false;

  availableFoodItems: any[] = [];
  selectedFoodOrders: any[] = []; // { food_item: id, quantity: n }

  // Payment Logic
  paymentMethods = [
    { id: 'card', name: 'Credit/Debit Card', icon: '💳' },
    { id: 'upi', name: 'UPI', icon: '📱' },
    { id: 'netbanking', name: 'Net Banking', icon: '🏦' }
  ];
  selectedPaymentMethod: string = '';

  // Payment Form Data
  upiId: string = '';
  isUpiVerified: boolean = false;
  isVerifyingUpi: boolean = false;


  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private bookingService: BookingService,
    private routeService: RoutesService,
    private cardsService: CardsService,
    private foodService: FoodService,
    private location: Location
  ) { }


  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.scheduleId = +params['scheduleId'];
      const seatsStr = params['seatNumbers'];
      const step = params['step'];

      if (seatsStr) {
        this.seatNumbers = seatsStr.split(',').map((s: string) => +s);
      }

      if (this.scheduleId && this.seatNumbers.length > 0) {
        this.fetchScheduleDetails();
        this.fetchCardDetails();

        // Restore state if returning from card application
        if (step) {
          this.bookingStep = +step;
          const backup = localStorage.getItem('booking_state');
          if (backup) {
            const data = JSON.parse(backup);
            this.passengers = data.passengers;
            this.contactPhone = data.contactPhone;
            this.contactEmail = data.contactEmail;
            this.selectedFoodOrders = data.foodOrders;
            // availableFoodItems will be sync'd when food items are fetched
            localStorage.removeItem('booking_state');
          }
        } else {
          this.initializePassengers();
        }
      } else {
        this.router.navigate(['/']);
      }
    });
  }

  initializePassengers(): void {
    this.passengers = [];
    for (let i = 0; i < this.seatNumbers.length; i++) {
      const seat = this.seatNumbers[i];
      this.passengers.push({
        name: '',
        age: null,
        gender: '',
        seat_number: seat
      });
    }
  }

  fetchCardDetails(): void {
    this.cardsService.getCards().subscribe({
      next: (cards) => {
        if (cards) {
          if (cards.length > 0) {
            this.userCard = cards[0];
          }
        }
      },
      error: (err) => {
        console.error('Failed to load card for points', err);
      }
    });
  }

  fetchScheduleDetails(): void {
    if (this.scheduleId == null) {
      return;
    }

    this.routeService.getScheduleById(this.scheduleId).subscribe({
      next: (data) => {
        this.schedule = data;
        this.loading = false;
        if (this.schedule) {
          if (this.schedule.route.distance_km > 50) {
            this.fetchFoodItems();
          }
        }
      },
      error: (err) => {
        this.loading = false;
        alert('Schedule not found: ' + (err.error?.detail || err.statusText));
        this.router.navigate(['/']);
      }
    });
  }

  fetchFoodItems(): void {
    this.foodService.getFoodItems().subscribe({
      next: (items) => {
        this.availableFoodItems = [];
        for (let i = 0; i < items.length; i++) {
          let item = items[i];
          let requestedQuantity = 0;

          // Check if already selected
          for (let j = 0; j < this.selectedFoodOrders.length; j++) {
            if (this.selectedFoodOrders[j].food_item === item.id) {
              requestedQuantity = this.selectedFoodOrders[j].quantity;
            }
          }

          this.availableFoodItems.push({
            id: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            description: item.description,
            requestedQuantity: requestedQuantity
          });
        }
        this.groupFoodByCategory();
      },
      error: (err) => {
        console.error('Failed to load food menu', err);
      }
    });
  }

  categorizedFood: any = {};
  foodCategories: string[] = [];

  groupFoodByCategory(): void {
    this.categorizedFood = {};
    for (let i = 0; i < this.availableFoodItems.length; i++) {
      let item = this.availableFoodItems[i];
      let category = item.category;

      if (!this.categorizedFood[category]) {
        this.categorizedFood[category] = [];
      }
      this.categorizedFood[category].push(item);
    }
    this.foodCategories = Object.keys(this.categorizedFood);
  }


  updateFoodQuantity(item: any, delta: number): void {
    let currentQty = item.requestedQuantity || 0;
    let newQty = currentQty + delta;
    if (newQty < 0) {
      newQty = 0;
    }
    item.requestedQuantity = newQty;
    this.syncFoodOrders();
  }

  syncFoodOrders(): void {
    this.selectedFoodOrders = [];
    for (let i = 0; i < this.availableFoodItems.length; i++) {
      let item = this.availableFoodItems[i];
      if (item.requestedQuantity > 0) {
        this.selectedFoodOrders.push({
          food_item: item.id,
          quantity: item.requestedQuantity
        });
      }
    }
  }

  nextStep(): void {
    if (this.bookingStep === 1) {
      let isValid = this.validateStep1();
      if (isValid == false) {
        return;
      }

      if (this.schedule.route.distance_km > 50) {
        this.bookingStep = 2;
      } else {
        this.bookingStep = 3;
      }
    } else if (this.bookingStep === 2) {
      this.bookingStep = 3;
    }
  }

  prevStep(): void {
    if (this.bookingStep === 3) {
      if (this.schedule.route.distance_km > 50) {
        this.bookingStep = 2;
      } else {
        this.bookingStep = 1;
      }
    } else if (this.bookingStep === 2) {
      this.bookingStep = 1;
    }
  }

  validateStep1(): boolean {
    if (this.contactPhone == '' || this.contactPhone.length != 10) {
      alert('Please enter a valid 10-digit contact phone number');
      return false;
    }

    if (this.contactEmail == '' || this.contactEmail.indexOf('@') == -1) {
      alert('Please enter a valid contact email address');
      return false;
    }

    // Validate each passenger
    for (let i = 0; i < this.passengers.length; i++) {
      let p = this.passengers[i];
      if (p.name == '') {
        alert('Please enter name for passenger in Seat ' + p.seat_number);
        return false;
      }
      if (p.age == null) {
        alert('Please enter age for passenger in Seat ' + p.seat_number);
        return false;
      }
      if (p.gender == '') {
        alert('Please select gender for passenger in Seat ' + p.seat_number);
        return false;
      }
    }
    return true;
  }


  get totalFoodCost(): number {
    let total = 0;
    for (let i = 0; i < this.availableFoodItems.length; i++) {
      let item = this.availableFoodItems[i];
      let qty = item.requestedQuantity || 0;
      total = total + (qty * item.price);
    }
    return total;
  }

  get grandTotal(): number {
    if (this.schedule == null) {
      return 0;
    }
    let ticketCost = this.schedule.fare * this.passengers.length;
    let serviceFee = 20;
    let total = ticketCost + serviceFee + this.totalFoodCost;
    return total;
  }

  confirmBooking(): void {

    if (!this.selectedPaymentMethod) {
      alert('Please select a payment method to proceed.');
      return;
    }

    // Basic Simulation of Payment Validation
    if (this.selectedPaymentMethod === 'netbanking') {
      const bankSelect = document.querySelector('.bank-select') as HTMLSelectElement;
      if (!bankSelect || !bankSelect.value) {
        alert("Please select your bank");
        return;
      }
    }

    if (this.selectedPaymentMethod === 'upi' && !this.isUpiVerified) {
      alert("Please verify your UPI ID before proceeding.");
      return;
    }

    // Validation is already done in validateStep1 and implied flow


    this.bookingInProgress = true;
    const bookingData: any = {
      schedule: this.scheduleId,
      passenger_phone: this.contactPhone.trim(),
      passenger_email: this.contactEmail.trim(),
      passengers: this.passengers,
      food_orders: this.selectedFoodOrders,
      use_points: this.usePoints
    };


    this.bookingService.createBooking(bookingData).subscribe({
      next: (res) => {
        this.bookingInProgress = false;
        // Redirect to confirmation page with booking ID
        this.router.navigate(['/booking/confirmation', res.id]);
      },
      error: (err) => {
        this.bookingInProgress = false;
        console.error('Booking Error:', err);
        // Improved error display
        const errorMsg = err.error ? JSON.stringify(err.error) : 'Booking failed. Please try again.';
        alert("Booking Failed: " + errorMsg);
      }
    });
  }

  applyForCard() {
    // Save current booking state to localStorage
    const state = {
      passengers: this.passengers,
      contactPhone: this.contactPhone,
      contactEmail: this.contactEmail,
      foodOrders: this.selectedFoodOrders
    };
    localStorage.setItem('booking_state', JSON.stringify(state));

    // Append step=3 to returnUrl to return to Payment step
    const currentUrl = this.router.url;
    const returnUrl = currentUrl.includes('?') ? `${currentUrl}&step=3` : `${currentUrl}?step=3`;

    this.router.navigate(['/cards/apply'], { queryParams: { returnUrl: returnUrl } });
  }

  verifyUPI() {
    if (!this.upiId || !this.upiId.includes('@')) {
      alert('Please enter a valid UPI ID');
      return;
    }

    this.isVerifyingUpi = true;
    setTimeout(() => {
      this.isVerifyingUpi = false;
      this.isUpiVerified = true;
      alert('UPI ID Verified Successfully!');
    }, 1500);
  }

  goBack(): void {
    this.location.back();
  }
}

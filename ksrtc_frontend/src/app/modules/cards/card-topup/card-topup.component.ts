import { Component, EventEmitter, Input, OnInit, Output, ViewChild } from '@angular/core';
import { CardsService } from '../../../core/services/cards.service';
import { UserService } from '../../../core/services/user.service';
import { PaymentModalComponent } from '../../../shared/components/payment-modal/payment-modal.component';

@Component({
  selector: 'app-card-topup',
  templateUrl: './card-topup.component.html',
  styleUrls: ['./card-topup.component.css']
})
export class CardTopupComponent implements OnInit {
  @Input() cardId!: number;
  @Output() onSuccess = new EventEmitter<void>();

  amount: number = 100;
  loading = false;
  message: string | null = null;
  error: string | null = null;
  showPaymentModal = false;

  @ViewChild('paymentModal') paymentModal!: PaymentModalComponent;

  amounts = [100, 200, 500, 1000, 2000];

  constructor(
    private cardsService: CardsService,
    private userService: UserService
  ) { }

  ngOnInit(): void {
  }


  setAmount(val: number) {
    this.amount = val;
  }

  handleTopup() {
    if (this.amount <= 0) return;
    this.showPaymentModal = true;
  }

  processPayment(method: string) {
    this.loading = true;
    this.message = null;
    this.error = null;

    this.cardsService.topup(this.cardId, this.amount).subscribe({
      next: (res) => {
        this.paymentModal.setSuccess();
        setTimeout(() => {
          this.message = res.message || `Successfully added ₹${this.amount}!`;
          this.onSuccess.emit();
          this.loading = false;
          this.showPaymentModal = false;
        }, 1500);
      },
      error: (err) => {
        this.paymentModal.setFailed();
        this.error = err.error?.error || "Top-up failed. Please try again.";
        this.loading = false;
      }
    });
  }
}

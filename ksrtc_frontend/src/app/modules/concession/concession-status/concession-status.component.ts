import { Component, OnInit, ViewChild } from '@angular/core';
import { ConcessionService } from '../../../core/services/concession.service';
import { PaymentModalComponent } from '../../../shared/components/payment-modal/payment-modal.component';

@Component({
  selector: 'app-concession-status',
  templateUrl: './concession-status.component.html',
  styleUrls: ['./concession-status.component.css']
})
export class ConcessionStatusComponent implements OnInit {
  applications: any[] = [];
  loading = true;

  showPaymentModal = false;
  selectedApplicationId: number | null = null;
  selectedAmount: number = 0;

  @ViewChild('paymentModal') paymentModal!: PaymentModalComponent;

  constructor(private concessionService: ConcessionService) { }

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications() {
    this.loading = true;
    this.concessionService.getApplications().subscribe({
      next: (res) => {
        this.applications = res;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  onPay(app: any) {
    this.selectedApplicationId = app.id;
    this.selectedAmount = app.amount;
    this.showPaymentModal = true;
  }

  processPayment(method: string) {
    if (!this.selectedApplicationId) return;

    this.concessionService.pay(this.selectedApplicationId).subscribe({
      next: (res) => {
        this.paymentModal.setSuccess();
        setTimeout(() => {
          this.loadApplications();
          this.showPaymentModal = false;
        }, 1500);
      },
      error: (err) => {
        this.paymentModal.setFailed();
        console.error(err);
      }
    });
  }
}

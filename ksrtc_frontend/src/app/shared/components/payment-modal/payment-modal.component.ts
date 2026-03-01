import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
    selector: 'app-payment-modal',
    templateUrl: './payment-modal.component.html',
    styleUrls: ['./payment-modal.component.css']
})
export class PaymentModalComponent {
    @Input() amount: number = 0;
    @Output() onConfirm = new EventEmitter<string>();
    @Output() onCancel = new EventEmitter<void>();

    activeTab: 'upi' | 'card' | 'netbanking' = 'upi';
    selectedUpi: string = 'gpay';
    processing: boolean = false;
    status: 'idle' | 'processing' | 'success' | 'error' = 'idle';

    // Mock card data
    cardData = { number: '', expiry: '', cvv: '' };

    setTab(tab: 'upi' | 'card' | 'netbanking') {
        if (this.processing) return;
        this.activeTab = tab;
    }

    confirmPayment() {
        if (this.activeTab === 'card' && !this.cardData.number) {
            // Simple visual validation
            return;
        }

        this.processing = true;
        this.status = 'processing';

        // Simulate bank processing delay
        setTimeout(() => {
            this.onConfirm.emit(this.activeTab === 'upi' ? `upi_${this.selectedUpi}` : this.activeTab);
        }, 2000);
    }

    // Called by parent if backend fails
    setFailed() {
        this.status = 'error';
        this.processing = false;
    }

    // Called by parent if backend succeeds
    setSuccess() {
        this.status = 'success';
        setTimeout(() => {
            this.close();
        }, 1500);
    }

    close() {
        if (this.processing && this.status === 'processing') return;
        this.onCancel.emit();
    }
}

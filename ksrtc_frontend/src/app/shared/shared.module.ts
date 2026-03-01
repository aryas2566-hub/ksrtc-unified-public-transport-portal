import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RoutesSearchComponent } from '../modules/routes/routes-search/routes-search.component';
import { PaymentModalComponent } from './components/payment-modal/payment-modal.component';

@NgModule({
    declarations: [
        RoutesSearchComponent,
        PaymentModalComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule
    ],
    exports: [
        CommonModule,
        FormsModule,
        RouterModule,
        RoutesSearchComponent,
        PaymentModalComponent
    ]
})
export class SharedModule { }

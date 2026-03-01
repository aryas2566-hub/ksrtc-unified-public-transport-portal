import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ApplyConcessionComponent } from './apply-concession/apply-concession.component';
import { ConcessionStatusComponent } from './concession-status/concession-status.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConcessionReceiptComponent } from './concession-receipt/concession-receipt.component';
import { AdminConcessionManagementComponent } from './admin-concession-management/admin-concession-management.component';
import { AdminGuard } from '../../core/guards/admin.guard';
import { SharedModule } from '../../shared/shared.module';

const routes: Routes = [
    { path: '', redirectTo: 'apply', pathMatch: 'full' },
    { path: 'apply', component: ApplyConcessionComponent },
    { path: 'apply/:id', component: ApplyConcessionComponent },
    { path: 'status', component: ConcessionStatusComponent },
    { path: 'receipt/:id', component: ConcessionReceiptComponent },
    { path: 'admin', component: AdminConcessionManagementComponent, canActivate: [AdminGuard] },
];

@NgModule({
    declarations: [
        ApplyConcessionComponent,
        ConcessionStatusComponent,
        ConcessionReceiptComponent,
        AdminConcessionManagementComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        ReactiveFormsModule,
        SharedModule,
        RouterModule.forChild(routes)
    ]
})
export class ConcessionModule { }

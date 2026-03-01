import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CardDashboardComponent } from './card-dashboard/card-dashboard.component';
import { CardApplyComponent } from './card-apply/card-apply.component';
import { CardTopupComponent } from './card-topup/card-topup.component';
import { AdminCardManagementComponent } from './admin-card-management/admin-card-management.component';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { AdminGuard } from '../../core/guards/admin.guard';
import { SharedModule } from '../../shared/shared.module';

const routes: Routes = [
    { path: '', component: CardDashboardComponent },
    { path: 'apply', component: CardApplyComponent },
    {
        path: 'admin-dashboard',
        component: AdminDashboardComponent,
        canActivate: [AdminGuard]
    },
    {
        path: 'admin',
        component: AdminCardManagementComponent,
        canActivate: [AdminGuard]
    },
];

@NgModule({
    declarations: [
        CardDashboardComponent,
        CardApplyComponent,
        CardTopupComponent,
        AdminCardManagementComponent,
        AdminDashboardComponent
    ],
    imports: [
        CommonModule,
        FormsModule,
        SharedModule,
        RouterModule.forChild(routes)
    ]
})
export class CardsModule { }

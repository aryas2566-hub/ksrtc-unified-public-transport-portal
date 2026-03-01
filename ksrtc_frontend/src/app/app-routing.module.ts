import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { LoginComponent } from './modules/user/login/login.component';
import { RegisterComponent } from './modules/user/register/register.component';
import { HomeComponent } from './pages/home/home.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { AuthGuard } from './core/guards/auth.guard';
import { GuestGuard } from './core/guards/guest.guard';
// import { RoutesListComponent } from './modules/routes/routes-list/routes-list.component';




import { AboutComponent } from './pages/about/about.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'about', component: AboutComponent },
  { path: 'login', component: LoginComponent, canActivate: [GuestGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [GuestGuard] },
  { path: 'forgot-password', component: ForgotPasswordComponent, canActivate: [GuestGuard] },
  {
    path: 'routes',
    loadChildren: () =>
      import('./modules/routes/routes.module').then(m => m.RoutesModule)
  },
  {
    path: 'booking',
    loadChildren: () =>
      import('./modules/booking/booking.module').then(m => m.BookingModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'cards',
    loadChildren: () =>
      import('./modules/cards/cards.module').then(m => m.CardsModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'concession',
    loadChildren: () =>
      import('./modules/concession/concession.module').then(m => m.ConcessionModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'complaints',
    loadChildren: () =>
      import('./modules/complaint/complaint.module').then(m => m.ComplaintModule)
  }
];


@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {

  userData = {
    username: '',
    password: ''
  };

  constructor(
    private userService: UserService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  login() {
    this.userService.login(this.userData).subscribe({
      next: (res: any) => {
        localStorage.setItem('access', res.access);

        // Fetch profile to determine role-based redirection
        this.userService.getProfile().subscribe({
          next: (profile) => {
            const scheduleId = this.route.snapshot.queryParams['scheduleId'];
            const seatNumber = this.route.snapshot.queryParams['seatNumber'];
            const returnUrl = this.route.snapshot.queryParams['returnUrl'];

            if (profile.role.toUpperCase() === 'ADMIN') {
              this.router.navigate(['/cards/admin-dashboard']);
            } else if (scheduleId && seatNumber) {
              this.router.navigate(['/booking/create'], {
                queryParams: { scheduleId, seatNumber }
              });
            } else if (returnUrl) {
              this.router.navigateByUrl(returnUrl);
            } else {
              this.router.navigate(['/']);
            }
          },
          error: (err) => {
            console.error('Failed to fetch profile after login', err);
            this.router.navigate(['/']);
          }
        });
      },
      error: () => {
        alert('Login failed');
      }
    });
  }
}

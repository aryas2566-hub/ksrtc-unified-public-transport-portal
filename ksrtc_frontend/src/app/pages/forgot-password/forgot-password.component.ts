import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css']
})
export class ForgotPasswordComponent {

  email = '';
  step = 1; // 1 for request, 2 for reset
  newPassword = '';
  confirmPassword = '';
  loading = false;

  constructor(
    private userService: UserService,
    private router: Router
  ) { }

  sendResetLink() {
    if (!this.email) {
      alert('Please enter your email.');
      return;
    }

    this.loading = true;
    this.userService.requestPasswordReset(this.email).subscribe({
      next: (res: any) => {
        alert(res.message);
        this.step = 2;
        this.loading = false;
      },
      error: (err) => {
        alert(err.error?.error || 'Failed to initiate reset.');
        this.loading = false;
      }
    });
  }

  handleReset() {
    if (this.newPassword !== this.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }
    if (this.newPassword.length < 6) {
      alert('Password must be at least 6 characters.');
      return;
    }

    this.loading = true;
    this.userService.resetPassword({
      email: this.email,
      new_password: this.newPassword
    }).subscribe({
      next: (res: any) => {
        alert(res.message);
        this.router.navigate(['/login']);
        this.loading = false;
      },
      error: (err) => {
        alert(err.error?.error || 'Failed to reset password.');
        this.loading = false;
      }
    });
  }
}

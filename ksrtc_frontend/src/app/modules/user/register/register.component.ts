import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  userData = {
    username: '',
    password: '',
    email: ''
  };

  constructor(
    private userService: UserService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  register() {
    this.userService.register(this.userData).subscribe({
      next: () => {
        alert('Registration successful. Please login.');
        this.router.navigate(['/login'], {
          queryParams: this.route.snapshot.queryParams
        });
      },
      error: (err) => {
        let errorMsg = 'Registration failed.';
        if (err.error) {
          errorMsg += '\n' + Object.keys(err.error)
            .map(key => `${key}: ${err.error[key]}`)
            .join('\n');
        }
        alert(errorMsg);
      }
    });
  }
}



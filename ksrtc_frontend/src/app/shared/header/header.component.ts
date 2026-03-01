import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  isLoggedIn = false;
  isAdmin = false;

  constructor(
    private router: Router,
    private userService: UserService
  ) { }

  ngOnInit() {
    this.userService.isLoggedIn$.subscribe(state => {
      this.isLoggedIn = state;
      if (this.isLoggedIn) {
        this.checkAdminStatus();
      } else {
        this.isAdmin = false;
      }
    });
  }

  checkAdminStatus() {
    this.userService.getProfile().subscribe({
      next: (profile) => {
        this.isAdmin = profile && profile.role.toUpperCase() === 'ADMIN';
      },
      error: () => this.isAdmin = false
    });
  }

  logout() {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}

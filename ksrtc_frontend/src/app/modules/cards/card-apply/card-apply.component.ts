import { Component } from '@angular/core';
import { CardsService } from '../../../core/services/cards.service';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-card-apply',
  templateUrl: './card-apply.component.html',
  styleUrls: ['./card-apply.component.css']
})
export class CardApplyComponent {
  loading = false;
  error: string | null = null;
  success = false;

  profileData = {
    full_name: '',
    phone_number: '',
    email: '',
    depot: ''
  };

  depots = [
    'Thiruvananthapuram Central', 'Kollam', 'Pathanamthitta', 'Alappuzha',
    'Kottayam', 'Idukki', 'Ernakulam', 'Thrissur', 'Palakkad',
    'Malappuram', 'Kozhikode', 'Wayanad', 'Kannur', 'Kasaragod'
  ];

  returnUrl: string | null = null;

  constructor(
    private cardsService: CardsService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || null;
  }

  applyNow() {
    if (!this.profileData.full_name || !this.profileData.phone_number || !this.profileData.depot) {
      this.error = "Please fill in all required fields.";
      return;
    }

    this.loading = true;
    this.error = null;

    this.cardsService.applyForCard(this.profileData).subscribe({
      next: (res) => {
        this.success = true;
        this.loading = false;
        setTimeout(() => {
          if (this.returnUrl) {
            this.router.navigateByUrl(this.returnUrl);
          } else {
            this.router.navigate(['/cards']);
          }
        }, 2000);
      },
      error: (err) => {
        this.error = err.error?.detail || "Failed to apply for card. You might already have one.";
        this.loading = false;
      }
    });
  }
}

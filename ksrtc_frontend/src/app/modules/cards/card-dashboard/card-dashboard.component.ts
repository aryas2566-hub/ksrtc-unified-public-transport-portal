import { Component, OnInit } from '@angular/core';
import { CardsService } from '../../../core/services/cards.service';
import { Router } from '@angular/router';
import { UserService } from 'src/app/core/services/user.service';

@Component({
  selector: 'app-card-dashboard',
  templateUrl: './card-dashboard.component.html',
  styleUrls: ['./card-dashboard.component.css']
})
export class CardDashboardComponent implements OnInit {
  card: any = null;
  loading = true;
  error: string | null = null;
  isAdmin = false;

  constructor(
    private cardsService: CardsService,
    private router: Router,
    private userService: UserService
  ) { }

  ngOnInit(): void {
    this.fetchCard();
    this.checkAdminStatus();
  }

  checkAdminStatus() {
    this.userService.getProfile().subscribe({
      next: (profile) => {
        this.isAdmin = profile && profile.role.toUpperCase() === 'ADMIN';
      },
      error: (err) => {
        console.error('Failed to fetch profile', err);
      }
    });
  }

  fetchCard() {
    this.loading = true;
    this.cardsService.getCards().subscribe({
      next: (cards) => {
        if (cards && cards.length > 0) {
          this.card = cards[0];
        } else {
          this.router.navigate(['/cards/apply']);
        }
        this.loading = false;
      },
      error: (err) => {
        this.error = "Failed to load card details.";
        this.loading = false;
        console.error(err);
      }
    });
  }

  blockCard() {
    if (this.card && confirm('Are you sure you want to block this card? This action cannot be undone.')) {
      this.cardsService.blockCard(this.card.id).subscribe({
        next: () => {
          this.fetchCard();
        },
        error: (err) => alert('Failed to block card')
      });
    }
  }
}

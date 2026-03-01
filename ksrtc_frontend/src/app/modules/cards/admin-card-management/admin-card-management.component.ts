import { Component, OnInit } from '@angular/core';
import { CardsService } from '../../../core/services/cards.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-admin-card-management',
  templateUrl: './admin-card-management.component.html',
  styleUrls: ['./admin-card-management.component.css']
})
export class AdminCardManagementComponent implements OnInit {
  cards: any[] = [];
  loading = true;
  error: string | null = null;
  filterText: string = '';

  constructor(
    private cardsService: CardsService,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.fetchCards();
    this.route.queryParams.subscribe(params => {
      if (params['filter']) {
        this.filterText = params['filter'];
      }
    });
  }

  fetchCards() {
    this.loading = true;
    this.cardsService.getAdminCards().subscribe({
      next: (data) => {
        this.cards = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = "Failed to load cards. Make sure you have admin privileges.";
        this.loading = false;
      }
    });
  }

  handleBlock(id: number) {
    if (confirm('Are you sure you want to block this card?')) {
      this.cardsService.adminBlockCard(id).subscribe({
        next: () => {
          this.fetchCards();
        },
        error: (err) => alert('Block failed. Only admins can block cards.')
      });
    }
  }

  handleUnblock(id: number) {
    if (confirm('Are you sure you want to activate this card?')) {
      this.cardsService.adminUnblockCard(id).subscribe({
        next: () => {
          this.fetchCards();
        },
        error: (err) => alert('Activation failed. Only admins can activate cards.')
      });
    }
  }

  get filteredCards() {
    const search = this.filterText.toLowerCase().replace(/\s/g, '');
    return this.cards.filter(c => {
      const cardNum = (c.card_number || '').toString().toLowerCase().replace(/\s/g, '');
      const fullName = (c.full_name || '').toLowerCase();
      return cardNum.includes(search) || fullName.includes(search);
    });
  }
}

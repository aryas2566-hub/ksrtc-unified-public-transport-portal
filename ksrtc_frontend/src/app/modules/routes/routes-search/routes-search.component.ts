import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-routes-search',
  templateUrl: './routes-search.component.html',
  styleUrls: ['./routes-search.component.css']
})
export class RoutesSearchComponent {

  from = '';
  to = '';
  date = '';
  todayDate = new Date().toISOString().split('T')[0];

  constructor(private router: Router) { }

  setToday() {
    this.date = new Date().toISOString().split('T')[0];
  }

  setTomorrow() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.date = tomorrow.toISOString().split('T')[0];
  }

  searchBuses() {
    console.log('Searching:', this.from, this.to, this.date);

    this.router.navigate(['/routes/dashboard'], {
      queryParams: {
        from: this.from,
        to: this.to,
        date: this.date
      }
    });
  }
}


import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ConcessionService } from '../../../core/services/concession.service';

@Component({
  selector: 'app-concession-receipt',
  templateUrl: './concession-receipt.component.html',
  styleUrls: ['./concession-receipt.component.css']
})
export class ConcessionReceiptComponent implements OnInit {
  application: any = null;
  loading = true;
  error = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private concessionService: ConcessionService
  ) { }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadApplication(id);
      }
    });
  }

  loadApplication(id: number) {
    this.loading = true;
    this.concessionService.getApplication(id).subscribe({
      next: (data) => {
        this.application = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load receipt details.';
        this.loading = false;
        console.error(err);
      }
    });
  }

  printReceipt() {
    window.print();
  }

  goBack() {
    this.router.navigate(['/concession/status']);
  }
}

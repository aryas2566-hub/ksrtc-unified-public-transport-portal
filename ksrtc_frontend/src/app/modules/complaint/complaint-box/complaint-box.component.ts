import { Component, OnInit } from '@angular/core';
import { ComplaintService } from '../../../core/services/complaint.service';
import { RoutesService } from '../../../core/services/route.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-complaint-box',
    templateUrl: './complaint-box.component.html',
    styleUrls: ['./complaint-box.component.css']
})
export class ComplaintBoxComponent implements OnInit {
    complaint: any = {
        category: 'GENERAL',
        subject: '',
        description: '',
        bus: null,
        rating: null,
        card_number: '',
        concession_id: null
    };

    buses: any[] = [];
    submitting = false;
    successMessage = '';
    errorMessage = '';

    constructor(
        private complaintService: ComplaintService,
        private routesService: RoutesService,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.loadBuses();
        this.checkQueryParams();
    }

    checkQueryParams() {
        this.route.queryParams.subscribe(params => {
            if (params['busId']) {
                this.complaint.bus = Number(params['busId']);
                this.complaint.category = 'REVIEW';
                this.complaint.subject = 'Bus Review';
            }
            if (params['category']) {
                this.complaint.category = params['category'];
            }
        });
    }

    loadBuses() {
        this.routesService.getAllBuses().subscribe({
            next: (data) => this.buses = data,
            error: (err) => console.error('Failed to load buses', err)
        });
    }

    onSubmit() {
        this.submitting = true;
        this.successMessage = '';
        this.errorMessage = '';

        // Cleanup data based on category
        const submissionData = { ...this.complaint };
        if (submissionData.category !== 'REVIEW') {
            submissionData.bus = null;
            submissionData.rating = null;
        }
        if (submissionData.category !== 'LOST_CARD') {
            submissionData.card_number = '';
        }
        if (submissionData.category !== 'CONCESSION') {
            submissionData.concession_id = null;
        }

        this.complaintService.submitComplaint(submissionData).subscribe({
            next: () => {
                this.successMessage = 'Your complaint/review has been submitted successfully.';
                this.resetForm();
                this.submitting = false;
            },
            error: (err) => {
                this.errorMessage = 'Failed to submit. Please try again later.';
                this.submitting = false;
                console.error(err);
            }
        });
    }

    resetForm() {
        this.complaint = {
            category: 'GENERAL',
            subject: '',
            description: '',
            bus: null,
            rating: null,
            card_number: '',
            concession_id: null
        };
    }
}

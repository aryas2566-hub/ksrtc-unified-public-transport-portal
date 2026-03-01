import { Component, OnInit } from '@angular/core';
import { ConcessionService } from '../../../core/services/concession.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-admin-concession-management',
    templateUrl: './admin-concession-management.component.html',
    styleUrls: ['./admin-concession-management.component.css']
})
export class AdminConcessionManagementComponent implements OnInit {
    applications: any[] = [];
    loading = true;
    filterText: string = '';
    rejectionReasons: { [key: number]: string } = {};
    editingReason: { [key: number]: boolean } = {};

    constructor(
        private concessionService: ConcessionService,
        private route: ActivatedRoute
    ) { }

    ngOnInit(): void {
        this.loadApplications();
        this.route.queryParams.subscribe(params => {
            if (params['filter']) {
                this.filterText = params['filter'];
            }
        });
    }

    loadApplications() {
        this.loading = true;
        this.concessionService.getAdminApplications().subscribe({
            next: (data) => {
                this.applications = data;
                this.loading = false;
            },
            error: (err) => {
                console.error(err);
                this.loading = false;
            }
        });
    }

    approve(id: number) {
        if (confirm('Are you sure you want to approve this concession application?')) {
            this.concessionService.approve(id).subscribe({
                next: () => {
                    alert('Application approved successfully');
                    this.loadApplications();
                },
                error: (err) => alert('Failed to approve application')
            });
        }
    }

    reject(id: number) {
        const reason = this.rejectionReasons[id];
        if (!reason || reason.trim() === '') {
            alert('Please provide a reason for rejection in the Rejection Reason column.');
            return;
        }

        if (confirm('Are you sure you want to reject this concession application?')) {
            this.concessionService.reject(id, reason).subscribe({
                next: () => {
                    alert('Application rejected successfully');
                    this.loadApplications();
                    delete this.rejectionReasons[id];
                },
                error: (err) => alert('Failed to reject application')
            });
        }
    }

    startEditing(id: number, currentReason: string) {
        this.rejectionReasons[id] = currentReason;
        this.editingReason[id] = true;
    }

    cancelEditing(id: number) {
        delete this.rejectionReasons[id];
        this.editingReason[id] = false;
    }

    updateReason(id: number) {
        const reason = this.rejectionReasons[id];
        if (!reason || reason.trim() === '') {
            alert('Please provide a reason.');
            return;
        }

        this.concessionService.updateRejectionReason(id, reason).subscribe({
            next: () => {
                alert('Rejection reason updated successfully');
                this.loadApplications();
                this.editingReason[id] = false;
                delete this.rejectionReasons[id];
            },
            error: (err) => alert('Failed to update rejection reason')
        });
    }

    getViewUrl(url: string) {
        if (!url) return '#';
        if (url.startsWith('http')) return url;
        return `http://localhost:8000${url}`;
    }

    get filteredApplications() {
        const search = this.filterText.toLowerCase().trim();
        if (!search) return this.applications;
        return this.applications.filter(app =>
            app.id.toString() === search ||
            (app.full_name && app.full_name.toLowerCase().includes(search)) ||
            (app.institution_name && app.institution_name.toLowerCase().includes(search))
        );
    }
}

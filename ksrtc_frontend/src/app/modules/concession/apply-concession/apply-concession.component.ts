import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConcessionService } from '../../../core/services/concession.service';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-apply-concession',
  templateUrl: './apply-concession.component.html',
  styleUrls: ['./apply-concession.component.css']
})
export class ApplyConcessionComponent implements OnInit {
  applyForm!: FormGroup;
  loading = false;
  success = false;
  errorMessage = '';
  selectedFile: File | null = null;
  isEditMode = false;
  applicationId: number | null = null;
  existingDocumentUrl: string | null = null;

  showPaymentModal = false;
  paymentAmount = 0;

  constructor(
    private fb: FormBuilder,
    private concessionService: ConcessionService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.applyForm = this.fb.group({
      full_name: ['', Validators.required],
      phone_number: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      institution_name: ['', Validators.required],
      depot_name: ['', Validators.required],
      course: ['', Validators.required],
      academic_year: ['', Validators.required],
      age: ['', [Validators.required, Validators.min(5), Validators.max(25)]],
      validity_months: [3, Validators.required],
      document: [null, Validators.required]
    });

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.applicationId = +params['id'];
        this.loadApplicationData(this.applicationId);
      }
    });

    // Watch validity to update amount hint if needed (though UI handles it)
  }

  loadApplicationData(id: number) {
    this.loading = true;
    this.concessionService.getApplication(id).subscribe({
      next: (data) => {
        this.applyForm.patchValue({
          full_name: data.full_name,
          phone_number: data.phone_number,
          institution_name: data.institution_name,
          depot_name: data.depot_name,
          course: data.course,
          academic_year: data.academic_year,
          age: data.age,
          validity_months: data.validity_months
        });
        this.existingDocumentUrl = data.document;
        // Document is optional during edit
        this.applyForm.get('document')?.clearValidators();
        this.applyForm.get('document')?.updateValueAndValidity();
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to load application data.';
        this.loading = false;
      }
    });
  }

  get f() { return this.applyForm.controls; }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      this.selectedFile = event.target.files[0];
      this.applyForm.patchValue({
        document: this.selectedFile
      });
    }
  }

  onSubmit() {
    if (this.applyForm.invalid) return;

    // Calculate amount
    const validity = this.applyForm.get('validity_months')?.value;
    this.paymentAmount = validity * 100;

    // Show payment modal first
    this.showPaymentModal = true;
  }

  onPaymentConfirm(method: string) {
    this.loading = true;
    this.errorMessage = '';

    const formData = new FormData();
    Object.keys(this.applyForm.value).forEach(key => {
      if (key !== 'document' && this.applyForm.value[key] !== null) {
        formData.append(key, this.applyForm.value[key]);
      }
    });

    if (this.selectedFile) {
      formData.append('document', this.selectedFile, this.selectedFile.name);
    }

    // Add payment flag
    formData.append('payment_done', 'true');

    const request = this.isEditMode && this.applicationId
      ? this.concessionService.update(this.applicationId, formData)
      : this.concessionService.apply(formData);

    request.subscribe({
      next: (res) => {
        this.loading = false;
        this.showPaymentModal = false;
        // Redirect to receipt page
        const id = this.isEditMode ? this.applicationId : res.id;
        this.router.navigate(['/concession/receipt', id]);
      },
      error: (err) => {
        this.loading = false;
        this.showPaymentModal = false;
        if (err.error && typeof err.error === 'object') {
          this.errorMessage = Object.values(err.error).flat().join(', ');
        } else {
          this.errorMessage = 'Failed to submit application. Please try again.';
        }
        console.error(err);
      }
    });
  }
}

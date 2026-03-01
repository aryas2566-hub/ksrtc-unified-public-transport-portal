import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminCardManagementComponent } from './admin-card-management.component';

describe('AdminCardManagementComponent', () => {
  let component: AdminCardManagementComponent;
  let fixture: ComponentFixture<AdminCardManagementComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [AdminCardManagementComponent]
    });
    fixture = TestBed.createComponent(AdminCardManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

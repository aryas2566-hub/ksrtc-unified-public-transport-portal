import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApplyConcessionComponent } from './apply-concession.component';

describe('ApplyConcessionComponent', () => {
  let component: ApplyConcessionComponent;
  let fixture: ComponentFixture<ApplyConcessionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ApplyConcessionComponent]
    });
    fixture = TestBed.createComponent(ApplyConcessionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

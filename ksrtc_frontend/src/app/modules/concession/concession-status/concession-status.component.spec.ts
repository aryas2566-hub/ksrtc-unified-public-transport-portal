import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConcessionStatusComponent } from './concession-status.component';

describe('ConcessionStatusComponent', () => {
  let component: ConcessionStatusComponent;
  let fixture: ComponentFixture<ConcessionStatusComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ConcessionStatusComponent]
    });
    fixture = TestBed.createComponent(ConcessionStatusComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

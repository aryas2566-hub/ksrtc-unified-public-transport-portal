import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConcessionReceiptComponent } from './concession-receipt.component';

describe('ConcessionReceiptComponent', () => {
  let component: ConcessionReceiptComponent;
  let fixture: ComponentFixture<ConcessionReceiptComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ConcessionReceiptComponent]
    });
    fixture = TestBed.createComponent(ConcessionReceiptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

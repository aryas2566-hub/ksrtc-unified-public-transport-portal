import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardTopupComponent } from './card-topup.component';

describe('CardTopupComponent', () => {
  let component: CardTopupComponent;
  let fixture: ComponentFixture<CardTopupComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CardTopupComponent]
    });
    fixture = TestBed.createComponent(CardTopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

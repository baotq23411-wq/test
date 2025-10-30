import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentEwalletComponent } from './payment-ewallet.component';

describe('PaymentEwalletComponent', () => {
  let component: PaymentEwalletComponent;
  let fixture: ComponentFixture<PaymentEwalletComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentEwalletComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentEwalletComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaymentVietqrComponent } from './payment-vietqr.component';

describe('PaymentVietqrComponent', () => {
  let component: PaymentVietqrComponent;
  let fixture: ComponentFixture<PaymentVietqrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PaymentVietqrComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaymentVietqrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

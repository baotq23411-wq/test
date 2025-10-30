import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminBookingHistComponent } from './admin-booking-hist.component';

describe('AdminBookingHistComponent', () => {
  let component: AdminBookingHistComponent;
  let fixture: ComponentFixture<AdminBookingHistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminBookingHistComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminBookingHistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

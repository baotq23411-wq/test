import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccPointComponent } from './acc-point.component';

describe('AccPointComponent', () => {
  let component: AccPointComponent;
  let fixture: ComponentFixture<AccPointComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccPointComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccPointComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

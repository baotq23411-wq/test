import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FaqApComponent } from './faq-ap.component';

describe('FaqApComponent', () => {
  let component: FaqApComponent;
  let fixture: ComponentFixture<FaqApComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FaqApComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FaqApComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

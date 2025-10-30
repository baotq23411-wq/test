import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailTravelGuideComponent } from './detail-travel-guide.component';

describe('DetailTravelGuideComponent', () => {
  let component: DetailTravelGuideComponent;
  let fixture: ComponentFixture<DetailTravelGuideComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailTravelGuideComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailTravelGuideComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

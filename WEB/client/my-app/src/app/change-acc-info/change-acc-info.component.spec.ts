import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeAccInfoComponent } from './change-acc-info.component';

describe('ChangeAccInfoComponent', () => {
  let component: ChangeAccInfoComponent;
  let fixture: ComponentFixture<ChangeAccInfoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChangeAccInfoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangeAccInfoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

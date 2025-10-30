import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminFirstToolComponent } from './admin-first-tool.component';

describe('AdminFirstToolComponent', () => {
  let component: AdminFirstToolComponent;
  let fixture: ComponentFixture<AdminFirstToolComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminFirstToolComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminFirstToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SavedPassengerComponent } from './saved-passenger.component';

describe('SavedPassengerComponent', () => {
  let component: SavedPassengerComponent;
  let fixture: ComponentFixture<SavedPassengerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SavedPassengerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SavedPassengerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

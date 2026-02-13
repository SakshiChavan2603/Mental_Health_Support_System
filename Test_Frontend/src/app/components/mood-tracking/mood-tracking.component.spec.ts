import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoodQuizComponent } from './mood-tracking.component';

describe('MoodTrackingComponent', () => {
  let component: MoodQuizComponent;
  let fixture: ComponentFixture<MoodQuizComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [MoodQuizComponent]
    });
    fixture = TestBed.createComponent(MoodQuizComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

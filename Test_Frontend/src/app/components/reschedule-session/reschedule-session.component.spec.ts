import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RescheduleSessionComponent } from './reschedule-session.component';

describe('RescheduleSessionComponent', () => {
  let component: RescheduleSessionComponent;
  let fixture: ComponentFixture<RescheduleSessionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [RescheduleSessionComponent]
    });
    fixture = TestBed.createComponent(RescheduleSessionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CancelSessionComponent } from './cancel-session.component';

describe('CancelSessionComponent', () => {
  let component: CancelSessionComponent;
  let fixture: ComponentFixture<CancelSessionComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [CancelSessionComponent]
    });
    fixture = TestBed.createComponent(CancelSessionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

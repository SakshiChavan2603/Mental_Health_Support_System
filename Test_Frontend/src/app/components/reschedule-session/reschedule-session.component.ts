// reschedule-session.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup } from '@angular/forms';

@Component({
  selector: 'app-reschedule-session',
  templateUrl: './reschedule-session.component.html',
})
export class RescheduleSessionComponent implements OnInit {
  sessionId: string | null = null;
  rescheduleForm: FormGroup;
  message: string = '';

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private http: HttpClient
  ) {
    this.rescheduleForm = this.fb.group({
      newDateTime: [''],
    });
  }

  ngOnInit(): void {
    this.sessionId = this.route.snapshot.paramMap.get('sessionId');
  }

  onSubmit(): void {
    if (this.sessionId) {
      const newDateTime = this.rescheduleForm.get('newDateTime')?.value;
      this.http
        .put(`http://localhost:8000/sessions/${this.sessionId}`, { new_time: newDateTime })
        .subscribe({
          next: () => this.message = 'Your session has been successfully rescheduled.',
          error: () => this.message = 'Failed to reschedule. Try again.',
        });
    }
  }
}

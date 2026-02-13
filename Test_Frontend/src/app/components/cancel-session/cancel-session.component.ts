// cancel-session.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cancel-session',
  templateUrl: './cancel-session.component.html',
})
export class CancelSessionComponent implements OnInit {
  sessionId: string | null = null;
  message: string = 'Cancelling your session...';

  constructor(private route: ActivatedRoute, private http: HttpClient) {}

  ngOnInit(): void {
    this.sessionId = this.route.snapshot.paramMap.get('sessionId');
    if (this.sessionId) {
      this.http
        .delete(`http://localhost:8000/sessions/${this.sessionId}`)
        .subscribe({
          next: () => this.message = 'Your session has been successfully cancelled.',
          error: () => this.message = 'Failed to cancel the session. Please try again later.',
        });
    } else {
      this.message = 'Invalid session ID.';
    }
  }
}

// import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root'
// })
// export class MoodTrackingService {

//   constructor() { }
// }
//chatgpt
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class MoodTrackingService {
  private apiUrl = 'http://127.0.0.1:8000';

  constructor(private http: HttpClient) {}

  // Log Mood Manually
  logMood(mood: string, note: string): Observable<any> {
    const formData = new HttpParams()
      .set('mood', mood);
    return this.http.post(`${this.apiUrl}/save-mood/`, formData);
  }

  // Get All Mood History (Generic)
  getMoodHistory(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/mood-history/`);
  }

  // ✅ Get Mood History for Specific User
  getUserMoodHistory(email: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/mood-history?email=${email}`);
  }
}

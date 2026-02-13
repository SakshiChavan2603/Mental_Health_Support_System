import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VirtualService {

  private apiUrl = 'http://localhost:8000/send-zoom-link';

  constructor(private http: HttpClient) { }

  bookSession(bookingData: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/book-session`, bookingData);
  }

}

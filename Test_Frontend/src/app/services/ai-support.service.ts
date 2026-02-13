import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
const apiUrl = 'http://localhost:8000'; // your FastAPI server
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AiSupportService {

  constructor(private http: HttpClient) {}

  getChatbotResponse(message: string): Observable<any> {
    return this.http.post<any>(`${apiUrl}/chat`, { message });
  }
}
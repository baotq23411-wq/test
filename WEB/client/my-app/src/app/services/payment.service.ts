import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {
  private apiUrl = 'http://localhost:3000/api'; // URL API backend

  constructor(private http: HttpClient) {}

  // Hàm lưu booking (lịch sử đặt vé)
  saveBooking(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/booking/save`, payload);
  }
}

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BookingHistory {
  lichSu: any;
  hanhKhach: any;
  veDetail: any;
}

@Injectable({
  providedIn: 'root',
})
export class BookingHistoryService {
  private apiUrl = 'http://localhost:3000/api'; // Địa chỉ API backend

  constructor(private http: HttpClient) {}

  // Lấy danh sách lịch sử đặt vé của tài khoản theo UID
  getBookingHistoryForUser(): Observable<BookingHistory[]> {
    return this.http.get<BookingHistory[]>(
      `${this.apiUrl}/booking-history-all`
    );
  }
}

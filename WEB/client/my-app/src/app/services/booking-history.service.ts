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
    const UID = localStorage.getItem('UID') || '';
    return this.http.get<BookingHistory[]>(
      `${this.apiUrl}/booking-history-by-user?UID=${UID}`
    );
  }

  // Cập nhật trạng thái vé (ví dụ: chuyển sang "Đã hoàn")
  updateTicketStatus(
    ma_lich_su_dat_ve: string,
    ma_ve: string,
    trang_thai_ve: string
  ): Observable<any> {
    return this.http.put(`${this.apiUrl}/lichsu/update-ve`, {
      ma_lich_su_dat_ve,
      ma_ve,
      trang_thai_ve,
    });
  }
}

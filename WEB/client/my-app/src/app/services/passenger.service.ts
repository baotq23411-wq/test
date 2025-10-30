import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Customer {
  id?: number;
  ma_hanh_khach?: string;
  danh_xung?: string; // Mr, Mrs, Ms
  ho_hanh_khach: string;
  ten_hanh_khach: string;
  so_dien_thoai: string;
  quoc_tich: string;
  ngay_sinh: string;
}

@Injectable({
  providedIn: 'root',
})
export class PassengerService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  savePassenger(data: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/hanhkhach/save`, data);
  }

  addPassenger(passenger: Customer, UID: string): Observable<Customer> {
    return this.http.post<Customer>(`${this.apiUrl}/hanhkhach/add`, {
      ...passenger,
      UID,
    });
  }

  updatePassenger(passenger: Customer): Observable<Customer> {
    return this.http.put<Customer>(
      `${this.apiUrl}/hanhkhach/update/${passenger.ma_hanh_khach}`,
      passenger
    );
  }

  deletePassenger(ma_hanh_khach: string): Observable<any> {
    const UID = localStorage.getItem('UID') || '';
    // Gọi endpoint /api/hanhkhach/remove/:ma_hanh_khach, kèm UID trong query
    return this.http.delete<any>(
      `${this.apiUrl}/hanhkhach/remove/${ma_hanh_khach}?UID=${UID}`
    );
  }

  getPassengersByUID(): Observable<Customer[]> {
    const UID = localStorage.getItem('UID') || '';
    return this.http.get<Customer[]>(`${this.apiUrl}/passengers?UID=${UID}`);
  }
}

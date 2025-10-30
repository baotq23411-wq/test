import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private loginUrl = 'http://localhost:3000/api/login';
  private verifyPasswordUrl = 'http://localhost:3000/api/verify-password';
  private updateAccountUrl = 'http://localhost:3000/api/account/update';
  private accountInfoUrl = 'http://localhost:3000/api/account/info';
  private updatePointsUrl = 'http://localhost:3000/api/account/updatePoints';

  constructor(private http: HttpClient) {}

  login(credentials: any): Observable<any> {
    return this.http.post(this.loginUrl, credentials).pipe(
      tap((response: any) => {
        if (response.token) {
          localStorage.setItem('token', response.token);
        }
        if (response.taiKhoan && response.taiKhoan.uid) {
          localStorage.setItem('UID', response.taiKhoan.uid);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('UID');
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  getCurrentAccount(): Observable<any> {
    const UID = localStorage.getItem('UID') || '';
    return this.http.get<any>(`${this.accountInfoUrl}?UID=${UID}`);
  }

  verifyPassword(UID: string, currentPassword: string): Observable<any> {
    return this.http.post(this.verifyPasswordUrl, { UID, currentPassword });
  }

  updateAccountInfo(UID: string, updateData: any): Observable<any> {
    return this.http.put(this.updateAccountUrl, { UID, ...updateData });
  }

  updatePoints(pointsPayload: any): Observable<any> {
    return this.http.put(this.updatePointsUrl, pointsPayload);
  }
}

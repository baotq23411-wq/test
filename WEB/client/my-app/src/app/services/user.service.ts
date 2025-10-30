import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { catchError, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private api_url = 'http://localhost:3000/api/register';

  constructor(private http: HttpClient) {}

  private handleError(err: HttpErrorResponse): Observable<never> {
    // Trả về lỗi từ backend (có thể bao gồm errors hoặc message)
    return throwError(() => err.error || { message: 'Unknown error' });
  }

  register(user: any): Observable<any> {
    return this.http
      .post(this.api_url, user)
      .pipe(catchError(this.handleError));
  }
}

import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { Router, ActivatedRoute } from '@angular/router';
import { catchError, EMPTY } from 'rxjs';
import { AuthService } from '../services/auth.service';

export function emailOrPhoneValidator(
  control: AbstractControl
): ValidationErrors | null {
  let value: string = control.value;
  if (!value) return null;

  // Loại bỏ khoảng trắng đầu/cuối
  value = value.trim();

  // Định dạng email
  const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  // Định dạng số điện thoại (cho phép số điện thoại có mã quốc gia)
  const phonePattern = /^(\+?\d{1,3}[-\s]?)?(\d{10,15})$/;

  if (emailPattern.test(value) || phonePattern.test(value)) {
    return null;
  } else {
    return { emailOrPhone: true };
  }
}

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
})
export class LoginPageComponent implements OnInit {
  loginForm!: FormGroup;
  returnUrl: string = '/';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService // Thêm AuthService
  ) {}

  ngOnInit() {
    this.loginForm = this.fb.group({
      emailOrPhone: [
        '',
        [
          Validators.required,
          emailOrPhoneValidator, // Sử dụng custom validator
        ],
      ],
      mat_khau: ['', [Validators.required, Validators.minLength(6)]],
    });

    // Lấy returnUrl từ queryParams, nếu không có thì mặc định là '/'
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  formatLoginInput() {
    let control = this.loginForm.get('emailOrPhone');
    if (!control) return;

    let value = control.value;

    // Nếu giá trị chứa ký tự '@' hoặc có chữ cái (a-zA-Z) thì coi như đang nhập email, không xử lý định dạng số điện thoại
    if (value.indexOf('@') !== -1 || /[a-zA-Z]/.test(value)) {
      return;
    }

    // Xóa bỏ các ký tự không hợp lệ (chỉ giữ số và dấu '+')
    value = value.replace(/[^0-9+]/g, '');

    // Nếu số bắt đầu bằng 0 và có đúng 10 chữ số (VD: 0395163100)
    if (value.startsWith('0') && value.length === 10) {
      value = '+84' + value.substring(1);
    }

    // Nếu số không bắt đầu bằng 0 và không có dấu '+' nhưng có từ 9-15 chữ số, thêm +84
    else if (
      !value.startsWith('0') &&
      !value.startsWith('+') &&
      value.length >= 9 &&
      value.length <= 15
    ) {
      value = '+84' + value;
    }

    // Nếu đã nhập số có mã quốc gia hợp lệ (bắt đầu bằng '+'), kiểm tra lại định dạng
    else if (value.startsWith('+')) {
      const countryCodeMatch = value.match(/^(\+\d{1,3})(\d{6,14})$/);
      if (countryCodeMatch) {
        let countryCode = countryCodeMatch[1];
        let mainNumber = countryCodeMatch[2];
        value = `${countryCode}${mainNumber}`;
      }
    }

    control.setValue(value, { emitEvent: false });
  }

  onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.authService
      .login(this.loginForm.value)
      .pipe(
        catchError((error) => {
          if (error.error && error.error.message === 'Sai mật khẩu') {
            Swal.fire({
              title: 'Đăng nhập thất bại!',
              text: 'Mật khẩu không đúng. Vui lòng kiểm tra lại!',
              icon: 'error',
              confirmButtonText: 'Thử lại',
            }).then(() => {
              this.loginForm.get('mat_khau')?.reset();
            });
          } else if (
            error.error &&
            error.error.message === 'Email/Số điện thoại chưa đăng ký'
          ) {
            Swal.fire({
              title: 'Tài khoản chưa được đăng ký!',
              text: 'Email hoặc số điện thoại chưa được đăng ký. Đăng ký ngay?',
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Đăng ký',
              cancelButtonText: 'Hủy',
            }).then((result) => {
              if (result.isConfirmed) {
                this.router.navigate(['/register']);
              } else {
                this.loginForm.reset();
              }
            });
          } else {
            Swal.fire({
              title: 'Đăng nhập thất bại!',
              text: 'Có lỗi xảy ra, vui lòng thử lại.',
              icon: 'error',
              confirmButtonText: 'Thử lại',
            });
          }
          return EMPTY;
        })
      )
      .subscribe((response: any) => {
        // Lưu UID vào localStorage
        localStorage.setItem('UID', response.taiKhoan.uid);
        // Điều hướng về returnUrl
        this.router.navigateByUrl(this.returnUrl);
        Swal.fire({
          title: 'Đăng nhập thành công!',
          text: 'Chào mừng bạn quay trở lại.',
          icon: 'success',
          confirmButtonText: 'OK',
          timer: 2000,
          timerProgressBar: true,
        });
      });
  }
}

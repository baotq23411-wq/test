import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserToolbarComponent } from '../user-toolbar/user-toolbar.component';
import Swal from 'sweetalert2';
import { AuthService } from '../services/auth.service';
import { EMPTY } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-change-acc-info',
  imports: [
    CommonModule,
    UserToolbarComponent,
    ReactiveFormsModule,
    FooterComponent,
  ],
  templateUrl: './change-acc-info.component.html',
  styleUrls: ['./change-acc-info.component.css'],
})
export class ChangeAccInfoComponent implements OnInit {
  accForm!: FormGroup;
  currentAccount: any; // Sẽ được load từ backend

  constructor(private fb: FormBuilder, private authService: AuthService) {}

  ngOnInit(): void {
    this.accForm = this.fb.group({
      ho_ten: [
        '',
        [Validators.required, Validators.pattern('^[a-zA-ZÀ-ỹ ]+$')],
      ],
      so_dien_thoai: [
        '',
        [Validators.required, Validators.pattern('^(\\+\\d{1,2})?\\d{10,16}$')],
      ],
      email: [{ value: '', disabled: true }],
      changePassword: [false],
      currentPassword: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
    });

    this.authService.getCurrentAccount().subscribe(
      (account) => {
        this.currentAccount = account;
        this.accForm.patchValue({
          ho_ten: account.ho_ten,
          so_dien_thoai: account.so_dien_thoai,
          email: account.email,
        });
      },
      (error) => {}
    );
  }

  formatPhoneNumber() {
    let phoneControl = this.accForm.get('so_dien_thoai');
    if (!phoneControl) return;
    let phoneValue = phoneControl.value;
    phoneValue = phoneValue.replace(/[^0-9+]/g, '');
    if (phoneValue.startsWith('0') && phoneValue.length === 10) {
      phoneValue = '+84' + phoneValue.substring(1);
    } else if (
      !phoneValue.startsWith('0') &&
      !phoneValue.startsWith('+') &&
      phoneValue.length >= 9 &&
      phoneValue.length <= 15
    ) {
      phoneValue = '+84' + phoneValue;
    } else if (phoneValue.startsWith('+')) {
      const countryCodeMatch = phoneValue.match(/^(\+\d{1,3})(\d{6,14})$/);
      if (countryCodeMatch) {
        let countryCode = countryCodeMatch[1];
        let mainNumber = countryCodeMatch[2];
        phoneValue = `${countryCode}${mainNumber}`;
      }
    }
    phoneControl.setValue(phoneValue, { emitEvent: false });
  }

  confirmAndUpdate() {
    Swal.fire({
      title: 'Xác nhận lưu thông tin',
      text: 'Bạn có chắc chắn muốn lưu thay đổi?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy',
    }).then((result) => {
      if (result.isConfirmed) {
        const updateData = {
          ho_ten: this.accForm.get('ho_ten')?.value,
          so_dien_thoai: this.accForm.get('so_dien_thoai')?.value,
          ...(this.accForm.get('changePassword')?.value && {
            newPassword: this.accForm.get('newPassword')?.value,
          }),
        };
        this.authService
          .updateAccountInfo(this.currentAccount.UID, updateData)
          .pipe(
            catchError((error) => {
              const errorMessage =
                error.error?.message ||
                'Không cập nhật được thông tin tài khoản';
              Swal.fire({
                title: 'Lỗi',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'Thử lại',
              });
              return EMPTY;
            })
          )
          .subscribe((response) => {
            Swal.fire({
              title: 'Thành công!',
              text: 'Thông tin tài khoản đã được cập nhật.',
              icon: 'success',
              confirmButtonText: 'OK',
              timer: 2000,
              timerProgressBar: true,
            });
            // Cập nhật lại currentAccount
            this.currentAccount.ho_ten = updateData.ho_ten;
            this.currentAccount.so_dien_thoai = updateData.so_dien_thoai;
            // Reset ô tick thay đổi mật khẩu và xóa thông tin mật khẩu
            this.accForm.patchValue({
              changePassword: false,
              currentPassword: '',
              newPassword: '',
            });
          });
      }
    });
  }

  onSubmit(): void {
    if (this.accForm.invalid) {
      this.accForm.markAllAsTouched();
      return;
    }
    if (this.accForm.get('changePassword')?.value) {
      const currentPwd = this.accForm.get('currentPassword')?.value;
      const newPwd = this.accForm.get('newPassword')?.value;
      if (!currentPwd || !newPwd) {
        Swal.fire({
          title: 'Nhập mật khẩu!',
          text: 'Vui lòng nhập mật khẩu hiện tại và mật khẩu mới',
          icon: 'error',
          confirmButtonText: 'Thử lại',
        });
        return;
      }
      this.authService
        .verifyPassword(this.currentAccount.UID, currentPwd)
        .subscribe(
          () => {
            this.confirmAndUpdate();
          },
          (err) => {
            Swal.fire({
              title: 'Mật khẩu hiện tại không đúng!',
              text: 'Vui lòng kiểm tra và thử lại',
              icon: 'error',
              confirmButtonText: 'Thử lại',
            });
          }
        );
    } else {
      this.confirmAndUpdate();
    }
  }
}

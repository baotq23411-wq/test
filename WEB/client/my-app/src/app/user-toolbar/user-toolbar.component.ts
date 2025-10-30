import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-user-toolbar',
  imports: [RouterModule],
  templateUrl: './user-toolbar.component.html',
  styleUrls: ['./user-toolbar.component.css'],
})
export class UserToolbarComponent implements OnInit {
  currentAccount: any = null;
  membership: string = 'BRONZE PRIORITY';
  membershipClass: string = 'bronze';

  constructor(public authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Lấy thông tin tài khoản từ backend thông qua AuthService
    this.authService.getCurrentAccount().subscribe({
      next: (account) => {
        this.currentAccount = account;
        this.setMembership(account.diem_tich_luy);
      },
      error: () => {
        // Nếu không lấy được thông tin, giữ mặc định
        this.currentAccount = {};
      },
    });
  }

  collapseSidebar(): void {
    const sidebarNav = document.getElementById('sidebarNav');
    if (sidebarNav && sidebarNav.classList.contains('show')) {
      sidebarNav.classList.remove('show');
    }
  }

  setMembership(diem_tich_luy: number): void {
    if (diem_tich_luy >= 50000000) {
      this.membership = 'DIAMOND PRIORITY';
      this.membershipClass = 'diamond';
    } else if (diem_tich_luy >= 20000000) {
      this.membership = 'PLATINUM PRIORITY';
      this.membershipClass = 'platinum-20m';
    } else if (diem_tich_luy >= 2500000) {
      this.membership = 'GOLD PRIORITY';
      this.membershipClass = 'gold';
    } else if (diem_tich_luy >= 50000) {
      this.membership = 'SILVER PRIORITY';
      this.membershipClass = 'silver';
    } else {
      this.membership = 'BRONZE PRIORITY';
      this.membershipClass = 'bronze';
    }
  }

  logout() {
    Swal.fire({
      title: 'Bạn có chắc chắn muốn đăng xuất?',
      text: 'Bạn sẽ cần đăng nhập lại để tiếp tục sử dụng những ưu đãi đặc biệt!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đăng xuất',
      cancelButtonText: 'Hủy',
      reverseButtons: true,
      customClass: {
        confirmButton: 'btn-grey',
        cancelButton: 'btn-red',
      },
    }).then((result) => {
      if (result.isConfirmed) {
        this.authService.logout();
        this.router.navigate(['']);
        Swal.fire({
          title: 'Đăng xuất thành công!',
          text: 'Hẹn gặp lại.',
          icon: 'success',
          confirmButtonText: 'OK',
          timer: 2000,
          timerProgressBar: true,
        });
      }
    });
  }
}

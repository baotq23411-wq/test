import { Component, OnInit } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css'],
})
export class HeaderComponent implements OnInit {
  currentAccount: any = null;
  membership: string = 'BRONZE PRIORITY';
  membershipClass: string = 'bronze';

  constructor(public authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Lấy thông tin tài khoản từ backend
    this.authService.getCurrentAccount().subscribe({
      next: (account) => {
        this.currentAccount = account;
        this.calculateMembership(account.diem_tich_luy);
      },
      error: () => {},
    });
  }

  collapseNavbar(): void {
    const navCollapse = document.getElementById('navbarNav');
    if (navCollapse && navCollapse.classList.contains('show')) {
      navCollapse.classList.remove('show');
    }
  }

  calculateMembership(diem_tich_luy: number): void {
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
          timer: 2000,
          timerProgressBar: true,
        });
      }
    });
  }
}

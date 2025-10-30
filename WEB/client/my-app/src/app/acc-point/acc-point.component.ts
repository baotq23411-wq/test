import { Component, OnInit } from '@angular/core';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';
import { UserToolbarComponent } from "../user-toolbar/user-toolbar.component";
import { CommonModule } from '@angular/common';
import { FooterComponent } from "../footer/footer.component";

interface MembershipInfo {
  level: string;
  nextThreshold: number; // 0 nếu đã đạt hạng cao nhất
  pointsNeeded: number;
  nextLevel?: string;
}

@Component({
  selector: 'app-acc-point',
  imports: [UserToolbarComponent, CommonModule, FooterComponent],
  templateUrl: './acc-point.component.html',
  styleUrl: './acc-point.component.css',
})
export class AccPointComponent implements OnInit {
  currentAccount: any;
  membershipInfo!: MembershipInfo;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.authService.getCurrentAccount().subscribe({
      next: (account) => {
        this.currentAccount = account;
        this.membershipInfo = this.calculateMembership(account.diem_tich_luy);
      },
      error: (err) => {
        Swal.fire({
          title: 'Lỗi',
          text: 'Không lấy được thông tin tài khoản',
          icon: 'error',
        });
      },
    });
  }

  calculateMembership(diem_tich_luy: number): MembershipInfo {
    // Xét hạng thành viên và ngưỡng cho hạng tiếp theo:
    // Nếu diem_tich_luy >= 50000000, hạng là DIAMOND PRIORITY
    if (diem_tich_luy >= 50000000) {
      return { level: 'DIAMOND PRIORITY', nextThreshold: 0, pointsNeeded: 0 };
    }
    // Nếu >= 20000000, hạng hiện tại là GOLD PRIORITY, next = DIAMOND PRIORITY (ngưỡng 50000000)
    else if (diem_tich_luy >= 20000000) {
      return {
        level: 'GOLD PRIORITY',
        nextThreshold: 50000000,
        pointsNeeded: 50000000 - diem_tich_luy,
        nextLevel: 'DIAMOND PRIORITY',
      };
    }
    // Nếu >= 50000, hạng hiện tại là SILVER PRIORITY, next = GOLD PRIORITY (ngưỡng 2500000)
    else if (diem_tich_luy >= 50000) {
      return {
        level: 'SILVER PRIORITY',
        nextThreshold: 2500000,
        pointsNeeded: 2500000 - diem_tich_luy,
        nextLevel: 'GOLD PRIORITY',
      };
    }
    // Nếu không, hạng là BRONZE PRIORITY, next = SILVER PRIORITY (ngưỡng 50000)
    else {
      return {
        level: 'BRONZE PRIORITY',
        nextThreshold: 50000,
        pointsNeeded: 50000 - diem_tich_luy,
        nextLevel: 'SILVER PRIORITY',
      };
    }
  }
}

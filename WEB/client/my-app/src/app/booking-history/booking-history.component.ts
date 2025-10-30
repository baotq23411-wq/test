// booking-history.component.ts
import { Component, OnInit } from '@angular/core';
import {
  BookingHistoryService,
  BookingHistory,
} from '../services/booking-history.service';
import { UserToolbarComponent } from '../user-toolbar/user-toolbar.component';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-booking-history',
  imports: [CommonModule, UserToolbarComponent, FooterComponent],
  templateUrl: './booking-history.component.html',
  styleUrls: ['./booking-history.component.css'],
})
export class BookingHistoryComponent implements OnInit {
  bookingHistoryList: BookingHistory[] = [];
  showModal = false;
  selectedTicket: any;
  selectedHistory: BookingHistory | null = null;

  // Mapping từ mã sân bay sang tên hiển thị cụ thể
  airportMapping: any = {
    SGN: 'TP.HCM (SGN)',
    HAN: 'Hà Nội (HAN)',
    DAD: 'Đà Nẵng (DAD)',
    CXR: 'Cam Ranh (CXR)',
    PQC: 'Phú Quốc (PQC)',
    HPH: 'Cát Bi (HPH)',
    VDO: 'Vân Đồn (VDO)',
    HUI: 'Phú Bài (HUI)',
    DLI: 'Liên Khương (DLI)',
    THD: 'Thọ Xuân (THD)',
    VCA: 'Cần Thơ (VCA)',
    DIN: 'Điện Biên Phủ (DIN)',
    VII: 'Vinh (VII)',
    VDH: 'Đồng Hới (VDH)',
    TBB: 'Tuy Hòa (TBB)',
    VCL: 'Chu Lai (VCL)',
    PXU: 'Pleiku (PXU)',
    BMV: 'Buôn Ma Thuột (BMV)',
    VKG: 'Rạch Giá (VKG)',
    CAH: 'Cà Mau (CAH)',
    VCS: 'Côn Đảo (VCS)',
  };

  // Mapping từ tên hãng hàng không sang đường dẫn logo
  airlineLogoMapping: any = {
    'Bamboo Airways': 'assets/bamboo.png',
    'VietJet Air': 'assets/vietjet.png',
    'Vietnam Airlines': 'assets/vnairline.png',
  };

  constructor(private bookingHistoryService: BookingHistoryService) {}

  ngOnInit(): void {
    this.bookingHistoryService.getBookingHistoryForUser().subscribe(
      (data) => {
        // Dữ liệu đã được sắp xếp từ backend theo ngày đặt vé giảm dần
        this.bookingHistoryList = data;
      },
      (error) => {
        console.error('Lỗi khi tải dữ liệu lịch sử:', error);
      }
    );
  }

  getAirlineLogo(airlineName: string): string {
    return this.airlineLogoMapping[airlineName] || 'assets/favicon.png';
  }

  getVietnameseDate(dateInput: any): string {
    if (!dateInput) return '';
    const dateObj = new Date(dateInput);
    const timeOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    } as const;
    const dateOptions = {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    } as const;
    const timeStr = dateObj.toLocaleTimeString('vi-VN', timeOptions);
    const dateStr = dateObj.toLocaleDateString('vi-VN', dateOptions);
    return `${timeStr} ${dateStr}`;
  }

  // Hàm tính trạng thái chuyến bay dựa trên giờ hiện tại
  getFlightStatus(ticket: any): string {
    const now = new Date();
    const catCanh = new Date(ticket.chuyenBay.gio_cat_canh);
    const haCanh = new Date(ticket.chuyenBay.gio_ha_canh);
    if (now >= haCanh) {
      return 'Đã hạ cánh';
    } else if (now >= catCanh) {
      return 'Đã cất cánh';
    } else {
      return 'Chưa cất cánh';
    }
  }

  openTicketDetail(history: BookingHistory, ticket: any): void {
    this.selectedHistory = history;
    this.selectedTicket = ticket; // ticket đã chứa thông tin ghế và chuyến bay
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedTicket = null;
    this.selectedHistory = null;
  }

  canRefund(ticket: any): boolean {
    if (!ticket || !ticket.chuyenBay || !ticket.chuyenBay.gio_cat_canh)
      return true;
    // Nếu vé đã hoàn, disable nút luôn.
    if (ticket.trang_thai_ve === 'Đã hoàn') return true;
    const now = new Date();
    const departure = new Date(ticket.chuyenBay.gio_cat_canh);
    // Nếu chuyến bay đã cất cánh hoặc thời gian đến giờ cất cánh còn ít hơn 12 giờ
    return (
      now >= departure ||
      departure.getTime() - now.getTime() < 12 * 60 * 60 * 1000
    );
  }

  requestRefund(): void {
    // Nếu nút đã disable (refund không được phép) thì không xử lý
    if (this.canRefund(this.selectedTicket)) {
      return;
    }
    Swal.fire({
      title: 'Xác nhận hoàn vé',
      text: 'Bạn có chắc muốn yêu cầu hoàn vé?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Đồng ý',
      cancelButtonText: 'Hủy',
    }).then((result) => {
      if (result.isConfirmed) {
        const ma_lich_su = this.selectedHistory?.lichSu.ma_lich_su_dat_ve;
        const ma_ve = this.selectedTicket.ma_ve;
        this.bookingHistoryService
          .updateTicketStatus(ma_lich_su, ma_ve, 'Đã hoàn')
          .subscribe(
            (response) => {
              // Cập nhật trạng thái vé trong giao diện
              this.selectedTicket.trang_thai_ve = 'Đã hoàn';
              Swal.fire({
                title: 'Hoàn vé thành công',
                icon: 'success',
                timer: 2000,
                showConfirmButton: false,
              });
            },
            (error) => {
              Swal.fire({
                title: 'Lỗi!',
                text: 'Không cập nhật được trạng thái vé.',
                icon: 'error',
                confirmButtonText: 'OK',
              });
            }
          );
      }
    });
  }
}

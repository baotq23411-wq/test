import { Component } from '@angular/core';
import {
  BookingHistoryService,
  BookingHistory,
} from '../services/booking-history.service';
import { CommonModule } from '@angular/common';
import { OnInit } from '@angular/core';

@Component({
  selector: 'app-admin-booking-hist',
  imports: [CommonModule],
  templateUrl: './admin-booking-hist.component.html',
  styleUrl: './admin-booking-hist.component.css',
})
export class AdminBookingHistComponent implements OnInit {
  bookingHistoryList: BookingHistory[] = [];
  filteredBookingHistoryList: BookingHistory[] = [];
  showModal = false;
  selectedTicket: any;
  selectedHistory: BookingHistory | null = null;

  // Thêm biến lưu trạng thái lọc, giá trị mặc định là tất cả ("all")
  filterStatus: string = 'all';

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
        // Cập nhật danh sách lọc ban đầu
        this.applyFilter();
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

  // Hàm thay đổi filter và cập nhật danh sách vé
  onFilterChange(newStatus: string): void {
    this.filterStatus = newStatus;
    this.applyFilter();
  }

  // Hàm lọc danh sách vé theo trạng thái (giả sử trạng thái vé nằm trong history.veDetail.trang_thai_ve)
  applyFilter(): void {
    if (this.filterStatus === 'all') {
      this.filteredBookingHistoryList = this.bookingHistoryList;
    } else {
      this.filteredBookingHistoryList = this.bookingHistoryList.filter(
        (history) => history.veDetail?.trang_thai_ve === this.filterStatus
      );
    }
  }
}

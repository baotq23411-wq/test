import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FlightService } from '../services/flight.service';
import { FormsModule } from '@angular/forms';
import { FooterComponent } from '../footer/footer.component';

@Component({
  selector: 'app-flight-list',
  imports: [CommonModule, FormsModule, FooterComponent],
  templateUrl: './flight-list.component.html',
  styleUrl: './flight-list.component.css',
})
export class FlightListComponent implements OnInit {
  flights: any[] = [];
  filteredFlights: any[] = [];
  message: string = '';

  // Thông tin tìm kiếm từ queryParams
  departureAirport: string = '';
  arrivalAirport: string = '';
  departureDate: string = '';
  seatClass: string = '';
  adultCount: number = 1;
  childCount: number = 0;
  infantCount: number = 0;

  // Bộ lọc nội bộ
  selectedStops: string[] = [];
  selectedAirlines: string[] = [];
  sortPrice: string = 'none';
  selectedTakeOffRanges: string[] = [];
  selectedLandingRanges: string[] = [];

  // Mapping logo hãng hàng không
  airlineLogoMapping: any = {
    'Bamboo Airways': 'assets/bamboo.png',
    'VietJet Air': 'assets/vietjet.png',
    'Vietnam Airlines': 'assets/vnairline.png',
  };

  // Mapping sân bay để hiển thị tên đầy đủ
  airportDisplayMapping: { [code: string]: string } = {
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

  // Thuộc tính cho popup tìm kiếm
  popupSearch: any = {
    departure: '',
    arrival: '',
    departureDate: '',
    seatClass: '',
    adultCount: 1,
    childCount: 0,
    infantCount: 0,
  };

  isSearchPopupOpen: boolean = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private flightService: FlightService
  ) {}

  ngOnInit(): void {
    // Lấy queryParams và gán các biến tìm kiếm, bao gồm số lượng người
    this.route.queryParams.subscribe((params) => {
      this.departureAirport = params['departure'] || '';
      this.arrivalAirport = params['arrival'] || '';
      this.departureDate = params['departureDate'] || '';
      this.seatClass = params['seatClass'] || '';
      this.adultCount = params['adult'] ? Number(params['adult']) : 1;
      this.childCount = params['child'] ? Number(params['child']) : 0;
      this.infantCount = params['infant'] ? Number(params['infant']) : 0;

      if (
        !this.departureAirport ||
        !this.arrivalAirport ||
        !this.departureDate ||
        !this.seatClass
      ) {
        this.message = 'Thiếu thông tin tìm kiếm.';
        this.flights = [];
        this.filteredFlights = [];
      } else {
        this.getFlights();
      }
    });
  }

  getFlights(): void {
    const paramsObj = {
      departure: this.departureAirport,
      arrival: this.arrivalAirport,
      departureDate: this.departureDate,
      seatClass: this.seatClass,
    };

    this.flightService.getFlights(paramsObj).subscribe(
      (data: any) => {
        if (data.message) {
          this.message = data.message;
          this.flights = [];
          this.filteredFlights = [];
        } else {
          this.flights = data;
          this.applyFilters();
        }
      },
      (error) => {
        console.error('Lỗi khi lấy danh sách chuyến bay:', error);
      }
    );
  }

  // Hàm hiển thị ngày bằng tiếng Việt
  getVietnameseDate(dateInput: any): string {
    if (!dateInput) return '';
    const dateObj = new Date(dateInput);
    const dateOptions = {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    } as const;
    return dateObj.toLocaleDateString('vi-VN', dateOptions);
  }

  getDuration(flight: any): string {
    const departure = new Date(flight.gio_cat_canh);
    const arrival = new Date(flight.gio_ha_canh);
    const diffMs = arrival.getTime() - departure.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMinutes = Math.floor((diffMs % 3600000) / 60000);
    return `${diffHours}h${diffMinutes}m`;
  }

  isTimeInRange(date: Date, range: string): boolean {
    const [startStr, endStr] = range.split(' - ');
    const [startHour, startMinute] = startStr.split(':').map(Number);
    const [endHour, endMinute] = endStr.split(':').map(Number);
    const time = date.getHours() * 60 + date.getMinutes();
    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;
    return time >= start && time < end;
  }

  applyFilters(): void {
    const totalPassengers = this.adultCount + this.childCount;
    const now = new Date();

    this.filteredFlights = this.flights
      // Bộ lọc: chỉ hiển thị chuyến bay có thời gian cất cánh còn ít nhất 90 phút nữa
      .filter((flight: any) => {
        const depTime = new Date(flight.gio_cat_canh);
        const diffMs = depTime.getTime() - now.getTime();
        return diffMs >= 90 * 60 * 1000;
      })
      // Bộ lọc: số ghế trống so với tổng hành khách
      .filter((flight: any) => {
        if (flight.availableSeats === undefined) {
          return true;
        }
        return flight.availableSeats >= totalPassengers;
      })
      .filter((flight: any) => {
        if (this.selectedStops.length > 0) {
          return this.selectedStops.includes(flight.chang_bay);
        }
        return true;
      })
      .filter((flight: any) => {
        if (this.selectedAirlines.length > 0) {
          return this.selectedAirlines.includes(flight.hang_hang_khong);
        }
        return true;
      })
      .filter((flight: any) => {
        if (this.selectedTakeOffRanges.length > 0) {
          const depTime = new Date(flight.gio_cat_canh);
          return this.selectedTakeOffRanges.some((range: any) =>
            this.isTimeInRange(depTime, range)
          );
        }
        return true;
      })
      .filter((flight: any) => {
        if (this.selectedLandingRanges.length > 0) {
          const arrTime = new Date(flight.gio_ha_canh);
          return this.selectedLandingRanges.some((range: any) =>
            this.isTimeInRange(arrTime, range)
          );
        }
        return true;
      })
      .sort((a: any, b: any) => {
        if (this.sortPrice === 'asc') return a.gia_ghe - b.gia_ghe;
        if (this.sortPrice === 'desc') return b.gia_ghe - a.gia_ghe;
        return (
          new Date(a.gio_cat_canh).getTime() -
          new Date(b.gio_cat_canh).getTime()
        );
      });

    this.message = this.filteredFlights.length
      ? ''
      : 'Không có chuyến bay phù hợp.';
  }

  toggleStopFilter(value: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      if (!this.selectedStops.includes(value)) {
        this.selectedStops.push(value);
      }
    } else {
      this.selectedStops = this.selectedStops.filter(
        (item: any) => item !== value
      );
    }
    this.applyFilters();
  }

  toggleAirlineFilter(value: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      if (!this.selectedAirlines.includes(value)) {
        this.selectedAirlines.push(value);
      }
    } else {
      this.selectedAirlines = this.selectedAirlines.filter(
        (item: any) => item !== value
      );
    }
    this.applyFilters();
  }

  toggleTakeOffFilter(range: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      if (!this.selectedTakeOffRanges.includes(range)) {
        this.selectedTakeOffRanges.push(range);
      }
    } else {
      this.selectedTakeOffRanges = this.selectedTakeOffRanges.filter(
        (item: any) => item !== range
      );
    }
    this.applyFilters();
  }

  toggleLandingFilter(range: string, event: Event): void {
    const target = event.target as HTMLInputElement;
    if (target.checked) {
      if (!this.selectedLandingRanges.includes(range)) {
        this.selectedLandingRanges.push(range);
      }
    } else {
      this.selectedLandingRanges = this.selectedLandingRanges.filter(
        (item: any) => item !== range
      );
    }
    this.applyFilters();
  }

  onSortPrice(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.sortPrice = target.value || 'none';
    this.applyFilters();
  }

  // --- Popup tìm kiếm ---
  openSearchPopup(): void {
    this.isSearchPopupOpen = true;
    // Copy thông tin hiện tại vào popupSearch
    this.popupSearch = {
      departure: this.departureAirport,
      arrival: this.arrivalAirport,
      departureDate: this.departureDate,
      seatClass: this.seatClass,
      adultCount: this.adultCount,
      childCount: this.childCount,
      infantCount: this.infantCount,
    };
  }

  closeSearchPopup(): void {
    this.isSearchPopupOpen = false;
  }

  updateSearch(): void {
    // Cập nhật thông tin tìm kiếm từ popupSearch
    this.departureAirport = this.popupSearch.departure;
    this.arrivalAirport = this.popupSearch.arrival;
    this.departureDate = this.popupSearch.departureDate;
    this.seatClass = this.popupSearch.seatClass;
    this.adultCount = this.popupSearch.adultCount;
    this.childCount = this.popupSearch.childCount;
    this.infantCount = this.popupSearch.infantCount;
    // Cập nhật URL với queryParams mới
    this.router.navigate(['/flight-list'], {
      queryParams: {
        departure: this.departureAirport,
        arrival: this.arrivalAirport,
        departureDate: this.departureDate,
        seatClass: this.seatClass,
        adult: this.adultCount,
        child: this.childCount,
        infant: this.infantCount,
      },
    });
    this.closeSearchPopup();
  }

  // Hàm chuyển hướng khi người dùng chọn một chuyến bay
  onSelectFlight(flight: any): void {
    this.router.navigate(['/passenger-form'], {
      queryParams: {
        flightId: flight.ma_chuyen_bay,
        departure: flight.san_bay_di,
        arrival: flight.san_bay_den,
        gio_cat_canh: flight.gio_cat_canh,
        gio_ha_canh: flight.gio_ha_canh,
        seatClass: this.seatClass,
        gia_ghe: flight.gia_ghe,
        hang: flight.hang_hang_khong,
        chang_bay: flight.chang_bay,
        adult: this.adultCount,
        child: this.childCount,
        infant: this.infantCount,
      },
    });
  }
}

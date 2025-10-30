import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FooterComponent } from '../footer/footer.component';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-payment-ewallet',
  imports: [CommonModule, FooterComponent],
  templateUrl: './payment-ewallet.component.html',
  styleUrl: './payment-ewallet.component.css',
})
export class PaymentEwalletComponent implements OnInit {
  selectedMethod: any = null;

  paymentMethods = [
    {
      name: 'MoMo',
      imgSrc: 'assets/MoMo_Logo.png',
      imgDetail: 'assets/MoMoQR.jpg',
      active: false,
    },
    {
      name: 'ZaloPay',
      imgSrc: 'assets/ZaloPay_Logo.png',
      imgDetail: 'assets/ZaloPayQR.jpg',
      active: false,
    },
  ];

  selectMethod(method: any, event: Event) {
    event.preventDefault();
    this.paymentMethods.forEach((m) => (m.active = false));
    method.active = true;
  }

  passengerData: any = {};
  flight: any = {};
  seatClass: string = '';
  totalPrice: number = 0;
  adultCount: number = 0;
  childCount: number = 0;
  infantCount: number = 0;

  currentAccount: any = null;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService
  ) {}

  airlineLogoMapping: any = {
    'Bamboo Airways': 'assets/bamboo.png',
    'VietJet Air': 'assets/vietjet.png',
    'Vietnam Airlines': 'assets/vnairline.png',
  };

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

  getVietnameseDate(dateInput: any): string {
    if (!dateInput) return '';
    const dateObj = new Date(dateInput);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    };
    return dateObj.toLocaleDateString('vi-VN', options);
  }

  getDuration(flight: any): string {
    if (!flight || !flight.gio_cat_canh || !flight.gio_ha_canh) return '';
    const departure = new Date(flight.gio_cat_canh);
    const arrival = new Date(flight.gio_ha_canh);
    const diffMs = arrival.getTime() - departure.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMinutes = Math.floor((diffMs % 3600000) / 60000);
    return `${diffHours}h${diffMinutes}m`;
  }

  ngOnInit(): void {
    this.selectedMethod = this.paymentMethods[0];
    this.selectedMethod.active = true;

    // Lấy query parameters từ URL
    this.route.queryParams.subscribe((params) => {
      if (params['passengerData']) {
        try {
          this.passengerData = JSON.parse(params['passengerData']);
          this.adultCount = this.passengerData.adults
            ? this.passengerData.adults.length
            : 0;
          this.childCount = this.passengerData.children
            ? this.passengerData.children.length
            : 0;
          this.infantCount = params['infantCount']
            ? Number(params['infantCount'])
            : 0;
        } catch (e) {
          console.error('Error parsing passengerData:', e);
          this.passengerData = {};
        }
      }
      if (params['flight']) {
        try {
          this.flight = JSON.parse(params['flight']);
        } catch (e) {
          console.error('Error parsing flight:', e);
          this.flight = {};
        }
      }
      this.seatClass = params['seatClass'] || '';
      if (params['totalPrice']) {
        this.totalPrice = Number(params['totalPrice']);
      }
    });

    // Lấy thông tin tài khoản
    this.authService.getCurrentAccount().subscribe((account) => {
      if (account) {
        this.currentAccount = account;
      }
    });
  }
}

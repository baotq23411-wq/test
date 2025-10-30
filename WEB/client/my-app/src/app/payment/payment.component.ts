import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import Swal from 'sweetalert2';
import { FooterComponent } from '../footer/footer.component';
import { AuthService } from '../services/auth.service';
import { PaymentService } from '../services/payment.service';

@Component({
  selector: 'app-payment',
  imports: [CommonModule, ReactiveFormsModule, FooterComponent],
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.css'],
})
export class PaymentComponent implements OnInit {
  selectedMethod: any = null;
  paymentForm!: FormGroup;

  // Thêm biến để lưu thông tin tài khoản đang đăng nhập (để lấy điểm thưởng)
  currentAccount: any = null;
  // Biến kiểm tra checkbox sử dụng điểm
  usePoints: boolean = false;

  // Các biến nhận dữ liệu truyền từ Passenger Form qua queryParams (đã stringify)
  passengerData: any = {};
  flight: any = {};
  seatClass: string = '';
  totalPrice: number = 0;
  adultCount: number = 0;
  childCount: number = 0;
  infantCount: number = 0;

  originalTotalPrice: number = 0; // Lưu giá trị ban đầu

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

  // Mảng các phương thức thanh toán
  paymentMethods = [
    {
      name: 'VietQR',
      imgSrc: 'assets/VietQR_Logo.png',
      path: '/payment-vietqr',
      details: [
        'Đảm bảo bạn có ví điện tử hoặc ứng dụng ngân hàng di động hỗ trợ thanh toán bằng VietQR.',
        'Mã QR sẽ xuất hiện sau khi bạn nhấp vào nút "Thanh toán". Chỉ cần lưu hoặc chụp màn hình mã QR để hoàn tất thanh toán của bạn trong thời hạn.',
        'Vui lòng sử dụng mã QR mới nhất được cung cấp để hoàn tất thanh toán của bạn.',
      ],
      active: false,
    },
    {
      name: 'E-Wallet',
      path: '/payment-ewallet',
      imgGroup: [
        { src: 'assets/MoMo_Logo.png', alt: 'MoMo' },
        { src: 'assets/ZaloPay_Logo.png', alt: 'ZaloPay' },
      ],
      details: [
        'Thanh toán chỉ có sẵn trên ứng dụng được liệt kê bên dưới. Đảm bảo bạn đã cài đặt ứng dụng ví điện tử của mình trước khi tiếp tục.',
        'Sau khi nhấp vào nút "Thanh toán", bạn sẽ được chuyển hướng đến chọn ví điện tử của mình để xem mã QR.',
        'Các tùy chọn có sẵn: MoMo và ZaloPay.',
      ],
      active: false,
    },
    {
      name: 'Mobile Banking',
      path: '/payment-banking',
      imgSrc: 'assets/MobileBanking_Logo.png',
      details: [
        'Đảm bảo bạn đã cài đặt ứng dụng ngân hàng di động trước khi tiếp tục.',
        'Sau khi nhấp vào nút "Thanh toán", bạn sẽ thấy danh sách các nhà cung cấp ngân hàng. Bạn có thể thanh toán bằng mã QR.',
      ],
      imgDetail: 'assets/Banking_Logo.webp',
      active: false,
    },
    {
      name: 'Thẻ thanh toán',
      imgSrc: 'assets/Card_Logo.png',
      details: [],
      active: false,
    },
    {
      name: 'Tại cửa hàng',
      details: [
        'Thanh toán chỉ có sẵn tại các quầy được liệt kê bên dưới trong giờ làm việc của họ.',
        'Để có trải nghiệm thanh toán liền mạch, vui lòng thanh toán số tiền chính xác trước khi hết thời gian thanh toán.',
      ],
      imgDetail: 'assets/Store_Logo.svg',
      active: false,
    },
  ];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    public authService: AuthService,
    private paymentService: PaymentService
  ) {}

  ngOnInit(): void {
    // Chọn phương thức mặc định (VietQR)
    this.selectedMethod = this.paymentMethods[0];
    this.selectedMethod.active = true;

    // Khởi tạo form thanh toán (cho phương thức Thẻ thanh toán)
    this.paymentForm = this.fb.group({
      cardNumber: [
        '',
        [Validators.required, Validators.pattern('^[0-9]{16}$')],
      ],
      validUntil: [
        '',
        [Validators.required, Validators.pattern('^(0[1-9]|1[0-2])/[0-9]{2}$')],
      ],
      cvv: ['', [Validators.required, Validators.pattern('^[0-9]{3,4}$')]],
      nameOnCard: [
        '',
        [Validators.required, Validators.pattern('^[A-Za-z ]+$')],
      ],
    });

    // Lấy query parameters từ URL (passengerData, flight, totalPrice, và số lượng hành khách)
    this.route.queryParams.subscribe((params) => {
      if (params['passengerData']) {
        try {
          this.passengerData = JSON.parse(params['passengerData']);
          // Tính số lượng từ mảng trong passengerData
          this.adultCount = this.passengerData.adults
            ? this.passengerData.adults.length
            : 0;
          this.childCount = this.passengerData.children
            ? this.passengerData.children.length
            : 0;
          // Nếu infantCount không được lưu trong passengerData, bạn có thể truyền riêng qua queryParams (nếu có)
          this.infantCount = params['infantCount']
            ? Number(params['infantCount'])
            : 0;
        } catch (e) {
          console.error('Error parsing passengerData:', e);
          this.passengerData = {};
          this.adultCount = 0;
          this.childCount = 0;
          this.infantCount = 0;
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
        // Lưu giá trị tổng thanh toán ban đầu
        this.originalTotalPrice = this.totalPrice;
      }
    });

    // Lấy thông tin tài khoản đăng nhập để biết điểm thưởng
    this.authService.getCurrentAccount().subscribe({
      next: (account) => {
        this.currentAccount = account;
      },
    });
  }

  // Phương thức để quay lại trang Passenger Form
  navigateBack(): void {
    window.history.back();
  }

  selectMethod(method: any, event: Event): void {
    event.preventDefault();
    this.paymentMethods.forEach((m) => (m.active = false));
    method.active = true;
    this.selectedMethod = method;
  }

  // Hàm xử lý tick chọn usePoints
  toggleUsePoints(event: any): void {
    // Nếu chưa đăng nhập, đảm bảo không tick được và không thay đổi giá trị
    if (!this.currentAccount) {
      this.usePoints = false;
      return;
    }
    const isChecked = event.target.checked;
    this.usePoints = isChecked;
    const discount = Number(this.currentAccount.diem_kha_dung);
    if (isChecked) {
      // Giảm totalPrice dựa trên giá trị ban đầu, không cộng dồn
      this.totalPrice = Math.max(this.originalTotalPrice - discount, 0);
    } else {
      // Trả lại giá trị ban đầu
      this.totalPrice = this.originalTotalPrice;
    }
  }

  pay(): void {
    const queryParams = {
      passengerData: JSON.stringify(this.passengerData),
      flight: JSON.stringify(this.flight),
      seatClass: this.seatClass,
      totalPrice: this.totalPrice,
      adultCount: this.adultCount,
      childCount: this.childCount,
      phuong_thuc_thanh_toan: this.selectedMethod.name,
      ngay_dat_ve: new Date().toISOString(),
      UID: this.currentAccount ? this.currentAccount.UID : null,
    };

    if (!this.selectedMethod) {
      Swal.fire({
        title: 'Vui lòng chọn phương thức thanh toán',
        icon: 'error',
        confirmButtonText: 'OK',
      });
      return;
    }

    // Nếu là "Thẻ thanh toán", kiểm tra form có hợp lệ không
    if (this.selectedMethod.name === 'Thẻ thanh toán') {
      if (this.paymentForm.invalid) {
        Object.keys(this.paymentForm.controls).forEach((field) => {
          this.paymentForm.get(field)?.markAsTouched();
        });
        return;
      } else {
        const bookingPayload = {
          passengerData: this.passengerData,
          flight: this.flight,
          seatClass: this.seatClass,
          totalPrice: this.totalPrice,
          adultCount: this.adultCount,
          childCount: this.childCount,
          phuong_thuc_thanh_toan: this.selectedMethod.name,
          ngay_dat_ve: new Date().toISOString(),
          UID: this.currentAccount ? this.currentAccount.UID : null,
        };

        this.paymentService.saveBooking(bookingPayload).subscribe(
          (res: any) => {
            if (this.currentAccount) {
              // Sau khi lưu booking thành công, cập nhật điểm
              const extraPoints = Math.floor(this.totalPrice / 100);
              const discountUsed =
                this.usePoints && this.currentAccount
                  ? Math.min(
                      Number(this.currentAccount.diem_kha_dung),
                      this.originalTotalPrice
                    )
                  : 0;
              const updatedDiemKhaDung =
                Number(this.currentAccount.diem_kha_dung) -
                discountUsed +
                extraPoints;
              const updatedDiemTichLuy =
                Number(this.currentAccount.diem_tich_luy) + extraPoints;

              this.authService
                .updatePoints({
                  UID: this.currentAccount.UID,
                  diem_kha_dung: updatedDiemKhaDung,
                  diem_tich_luy: updatedDiemTichLuy,
                })
                .subscribe();
            }
            setTimeout(() => {
              Swal.fire({
                title: 'Thanh toán thành công!',
                text: 'Vui lòng kiểm tra email để nhận vé điện tử.',
                icon: 'success',
                confirmButtonText: 'OK',
              }).then(() => {
                this.router.navigate(['/']);
              });
            }, 5000);
          },
          (err) => {
            Swal.fire({
              title: 'Thanh toán thất bại!',
              text: err.error.message || 'Vui lòng thử lại sau.',
              icon: 'error',
              confirmButtonText: 'OK',
            });
          }
        );
        return;
      }
    } else if (this.selectedMethod.name === 'Tại cửa hàng') {
      Swal.fire({
        title: 'Lưu ý khi thanh toán tại cửa hàng',
        text: 'Vui lòng thanh toán tại các quầy trong vòng 24 giờ sau khi đặt vé để tránh bị hủy đơn.',
        icon: 'warning',
        confirmButtonText: 'OK',
      }).then((result) => {
        this.router.navigate(['/']);

        const bookingPayload = {
          passengerData: this.passengerData,
          flight: this.flight,
          seatClass: this.seatClass,
          totalPrice: this.totalPrice,
          adultCount: this.adultCount,
          childCount: this.childCount,
          phuong_thuc_thanh_toan: this.selectedMethod.name,
          ngay_dat_ve: new Date().toISOString(),
          UID: this.currentAccount ? this.currentAccount.UID : null,
        };

        this.paymentService.saveBooking(bookingPayload).subscribe(
          (res: any) => {
            if (this.currentAccount) {
              // Sau khi lưu booking thành công, cập nhật điểm
              const extraPoints = Math.floor(this.totalPrice / 100);
              const discountUsed =
                this.usePoints && this.currentAccount
                  ? Math.min(
                      Number(this.currentAccount.diem_kha_dung),
                      this.originalTotalPrice
                    )
                  : 0;
              const updatedDiemKhaDung =
                Number(this.currentAccount.diem_kha_dung) -
                discountUsed +
                extraPoints;
              const updatedDiemTichLuy =
                Number(this.currentAccount.diem_tich_luy) + extraPoints;

              this.authService
                .updatePoints({
                  UID: this.currentAccount.UID,
                  diem_kha_dung: updatedDiemKhaDung,
                  diem_tich_luy: updatedDiemTichLuy,
                })
                .subscribe();
            }
          },
          (err) => {}
        );
      });
      return;
    } else if (this.selectedMethod.name === 'VietQR') {
      const bookingPayload = {
        passengerData: this.passengerData,
        flight: this.flight,
        seatClass: this.seatClass,
        totalPrice: this.totalPrice,
        adultCount: this.adultCount,
        childCount: this.childCount,
        phuong_thuc_thanh_toan: this.selectedMethod.name,
        ngay_dat_ve: new Date().toISOString(),
        UID: this.currentAccount ? this.currentAccount.UID : null,
      };

      this.paymentService.saveBooking(bookingPayload).subscribe(
        (res: any) => {
          if (this.currentAccount) {
            // Sau khi lưu booking thành công, cập nhật điểm
            const extraPoints = Math.floor(this.totalPrice / 100);
            const discountUsed =
              this.usePoints && this.currentAccount
                ? Math.min(
                    Number(this.currentAccount.diem_kha_dung),
                    this.originalTotalPrice
                  )
                : 0;
            const updatedDiemKhaDung =
              Number(this.currentAccount.diem_kha_dung) -
              discountUsed +
              extraPoints;
            const updatedDiemTichLuy =
              Number(this.currentAccount.diem_tich_luy) + extraPoints;

            this.authService
              .updatePoints({
                UID: this.currentAccount.UID,
                diem_kha_dung: updatedDiemKhaDung,
                diem_tich_luy: updatedDiemTichLuy,
              })
              .subscribe();
          }
          // Điều hướng đến trang chủ (hoặc trang khác) trước
          this.router
            .navigate([this.selectedMethod.path], { queryParams })
            .then(() => {
              // Sau khi điều hướng xong, đợi 5 giây rồi hiển thị thông báo
              setTimeout(() => {
                Swal.fire({
                  title: 'Thanh toán thành công!',
                  text: 'Vui lòng kiểm tra email để nhận vé điện tử.',
                  icon: 'success',
                  confirmButtonText: 'OK',
                }).then(() => {
                  this.router.navigate(['/']);
                });
              }, 5000);
            });
        },
        (err) => {
          Swal.fire({
            title: 'Thanh toán thất bại!',
            text: err.error.message || 'Vui lòng thử lại sau.',
            icon: 'error',
            confirmButtonText: 'OK',
          });
        }
      );
      return;
    } else if (this.selectedMethod.name === 'E-Wallet') {
      const bookingPayload = {
        passengerData: this.passengerData,
        flight: this.flight,
        seatClass: this.seatClass,
        totalPrice: this.totalPrice,
        adultCount: this.adultCount,
        childCount: this.childCount,
        phuong_thuc_thanh_toan: this.selectedMethod.name,
        ngay_dat_ve: new Date().toISOString(),
        UID: this.currentAccount ? this.currentAccount.UID : null,
      };

      this.paymentService.saveBooking(bookingPayload).subscribe(
        (res: any) => {
          if (this.currentAccount) {
            // Sau khi lưu booking thành công, cập nhật điểm
            const extraPoints = Math.floor(this.totalPrice / 100);
            const discountUsed =
              this.usePoints && this.currentAccount
                ? Math.min(
                    Number(this.currentAccount.diem_kha_dung),
                    this.originalTotalPrice
                  )
                : 0;
            const updatedDiemKhaDung =
              Number(this.currentAccount.diem_kha_dung) -
              discountUsed +
              extraPoints;
            const updatedDiemTichLuy =
              Number(this.currentAccount.diem_tich_luy) + extraPoints;

            this.authService
              .updatePoints({
                UID: this.currentAccount.UID,
                diem_kha_dung: updatedDiemKhaDung,
                diem_tich_luy: updatedDiemTichLuy,
              })
              .subscribe();
          }

          // Điều hướng đến trang chủ (hoặc trang khác) trước
          this.router
            .navigate([this.selectedMethod.path], { queryParams })
            .then(() => {
              // Sau khi điều hướng xong, đợi 5 giây rồi hiển thị thông báo
              setTimeout(() => {
                Swal.fire({
                  title: 'Thanh toán thành công!',
                  text: 'Vui lòng kiểm tra email để nhận vé điện tử.',
                  icon: 'success',
                  confirmButtonText: 'OK',
                }).then(() => {
                  this.router.navigate(['/']);
                });
              }, 5000);
            });
        },
        (err) => {
          Swal.fire({
            title: 'Thanh toán thất bại!',
            text: err.error.message || 'Vui lòng thử lại sau.',
            icon: 'error',
            confirmButtonText: 'OK',
          });
        }
      );
      return;
    } else if (this.selectedMethod.name === 'Mobile Banking') {
      const bookingPayload = {
        passengerData: this.passengerData,
        flight: this.flight,
        seatClass: this.seatClass,
        totalPrice: this.totalPrice,
        adultCount: this.adultCount,
        childCount: this.childCount,
        phuong_thuc_thanh_toan: this.selectedMethod.name,
        ngay_dat_ve: new Date().toISOString(),
        UID: this.currentAccount ? this.currentAccount.UID : null,
      };

      this.paymentService.saveBooking(bookingPayload).subscribe(
        (res: any) => {
          if (this.currentAccount) {
            // Sau khi lưu booking thành công, cập nhật điểm
            const extraPoints = Math.floor(this.totalPrice / 100);
            const discountUsed =
              this.usePoints && this.currentAccount
                ? Math.min(
                    Number(this.currentAccount.diem_kha_dung),
                    this.originalTotalPrice
                  )
                : 0;
            const updatedDiemKhaDung =
              Number(this.currentAccount.diem_kha_dung) -
              discountUsed +
              extraPoints;
            const updatedDiemTichLuy =
              Number(this.currentAccount.diem_tich_luy) + extraPoints;

            this.authService
              .updatePoints({
                UID: this.currentAccount.UID,
                diem_kha_dung: updatedDiemKhaDung,
                diem_tich_luy: updatedDiemTichLuy,
              })
              .subscribe();
          }

          // Điều hướng đến trang chủ (hoặc trang khác) trước
          this.router
            .navigate([this.selectedMethod.path], { queryParams })
            .then(() => {
              // Sau khi điều hướng xong, đợi 5 giây rồi hiển thị thông báo
              setTimeout(() => {
                Swal.fire({
                  title: 'Thanh toán thành công!',
                  text: 'Vui lòng kiểm tra email để nhận vé điện tử.',
                  icon: 'success',
                  confirmButtonText: 'OK',
                }).then(() => {
                  this.router.navigate(['/']);
                });
              }, 5000);
            });
        },
        (err) => {
          Swal.fire({
            title: 'Thanh toán thất bại!',
            text: err.error.message || 'Vui lòng thử lại sau.',
            icon: 'error',
            confirmButtonText: 'OK',
          });
        }
      );
      return;
    }
  }

  getErrorMessage(controlName: string): string {
    const control = this.paymentForm.get(controlName);
    if (control?.hasError('required')) {
      switch (controlName) {
        case 'cardNumber':
          return 'Vui lòng nhập số thẻ.';
        case 'validUntil':
          return 'Vui lòng nhập ngày hết hạn.';
        case 'cvv':
          return 'Vui lòng nhập CVV.';
        case 'nameOnCard':
          return 'Vui lòng nhập tên trên thẻ.';
        default:
          return `Vui lòng nhập ${controlName}.`;
      }
    } else if (control?.hasError('pattern')) {
      switch (controlName) {
        case 'cardNumber':
          return 'Số thẻ phải có 16 chữ số.';
        case 'validUntil':
          return 'Ngày hết hạn phải theo định dạng MM/YY.';
        case 'cvv':
          return 'CVV phải có 3 hoặc 4 chữ số.';
        case 'nameOnCard':
          return 'Tên trên thẻ chỉ bao gồm chữ và khoảng trắng.';
        default:
          return 'Dữ liệu không hợp lệ.';
      }
    }
    return '';
  }

  // Hàm chuyển đổi ngày sang định dạng tiếng Việt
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

  // Hàm tính thời lượng bay
  getDuration(flight: any): string {
    if (!flight || !flight.gio_cat_canh || !flight.gio_ha_canh) return '';
    const departure = new Date(flight.gio_cat_canh);
    const arrival = new Date(flight.gio_ha_canh);
    const diffMs = arrival.getTime() - departure.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMinutes = Math.floor((diffMs % 3600000) / 60000);
    return `${diffHours}h${diffMinutes}m`;
  }
}

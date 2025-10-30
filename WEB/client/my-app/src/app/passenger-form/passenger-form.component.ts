import { Component, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { FooterComponent } from '../footer/footer.component';
import { AuthService } from '../services/auth.service';
import Swal from 'sweetalert2';
import { PassengerService } from '../services/passenger.service';

@Component({
  selector: 'app-passenger-form',
  imports: [CommonModule, ReactiveFormsModule, FooterComponent],
  templateUrl: './passenger-form.component.html',
  styleUrls: ['./passenger-form.component.css'],
})
export class PassengerFormComponent implements OnInit {
  passengerForm!: FormGroup;
  flight: any = {}; // Sẽ lưu thông tin chuyến bay từ query params
  seatClass: string = '';
  adultCount: number = 1;
  childCount: number = 0;
  infantCount: number = 0;
  totalPrice: number = 0;

  currentAccount: any = null;

  // Lưu danh sách hành khách đã lưu (lấy từ API)
  savedPassengers: any[] = [];

  // Mảng để lưu ID của hành khách đã chọn cho từng form
  selectedAdultPassengers: string[] = [];
  selectedChildPassengers: string[] = [];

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

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private passengerService: PassengerService
  ) {}

  ngOnInit(): void {
    // Lấy query parameters từ URL
    this.route.queryParams.subscribe((params) => {
      // Lấy thông tin chuyến bay từ query params
      this.flight = {
        flightId: params['flightId'],
        departure: params['departure'],
        arrival: params['arrival'],
        gio_cat_canh: params['gio_cat_canh'],
        gio_ha_canh: params['gio_ha_canh'],
        gia_ghe: params['gia_ghe'] ? Number(params['gia_ghe']) : 0,
        hang_hang_khong: params['hang'],
        chang_bay: params['chang_bay'],
      };

      this.seatClass = params['seatClass'] || '';

      // Lấy số lượng hành khách
      this.adultCount = params['adult'] ? Number(params['adult']) : 1;
      this.childCount = params['child'] ? Number(params['child']) : 0;
      this.infantCount = params['infant'] ? Number(params['infant']) : 0;

      this.authService.getCurrentAccount().subscribe((account) => {
        if (account) {
          this.passengerService.getPassengersByUID().subscribe((passengers) => {
            this.savedPassengers = passengers;
          });
        }
      });

      this.calculateTotalPrice();
      this.initForm();
    });
  }

  initForm(): void {
    // Tạo form thông tin liên hệ
    this.passengerForm = this.fb.group({
      contact: this.fb.group({
        ho_ten: [
          '',
          [Validators.required, Validators.pattern('^[a-zA-ZÀ-ỹ ]+$')],
        ],
        phone: [
          '',
          [
            Validators.required,
            Validators.pattern('^(\\+\\d{1,2})?\\d{10,16}$'),
          ],
        ],
        email: ['', [Validators.required, Validators.email]],
      }),
      adults: this.fb.array([]),
      children: this.fb.array([]),
    });

    // Tạo các form con cho người lớn
    const adultsArray = this.passengerForm.get('adults') as FormArray;
    for (let i = 0; i < this.adultCount; i++) {
      adultsArray.push(
        this.fb.group({
          selectedPassengerId: [''], // Để lưu id hành khách đã chọn
          danh_xung: ['', Validators.required],
          ho: [
            '',
            [Validators.required, Validators.pattern('^[a-zA-ZÀ-ỹ ]+$')],
          ],
          ten: [
            '',
            [Validators.required, Validators.pattern('^[a-zA-ZÀ-ỹ ]+$')],
          ],
          birthDate: ['', [Validators.required, this.adultAgeValidator]],
          quoc_tich: ['', Validators.required],
          phone: ['', Validators.pattern('^(\\+\\d{1,2})?\\d{10,16}$')],
        })
      );
    }

    // Tạo các form con cho trẻ em
    const childrenArray = this.passengerForm.get('children') as FormArray;
    for (let i = 0; i < this.childCount; i++) {
      childrenArray.push(
        this.fb.group({
          selectedPassengerId: [''], // Control mới
          danh_xung: ['', Validators.required],
          ho: [
            '',
            [Validators.required, Validators.pattern('^[a-zA-ZÀ-ỹ ]+$')],
          ],
          ten: [
            '',
            [Validators.required, Validators.pattern('^[a-zA-ZÀ-ỹ ]+$')],
          ],
          birthDate: ['', [Validators.required, this.childAgeValidator]],
          quoc_tich: ['', Validators.required],
          phone: ['', Validators.pattern('^(\\+\\d{1,2})?\\d{10,16}$')],
        })
      );
    }

    // Nếu có tài khoản đăng nhập, tự động điền thông tin liên hệ
    this.authService.getCurrentAccount().subscribe((account) => {
      if (account) {
        (this.passengerForm.get('contact') as FormGroup).patchValue({
          ho_ten: account.ho_ten,
          phone: account.so_dien_thoai,
          email: account.email,
        });
        this.currentAccount = account;
      }
    });

    // Khởi tạo mảng lưu trữ các hành khách đã chọn cho từng form
    this.selectedAdultPassengers = new Array(this.adultCount).fill(null);
    this.selectedChildPassengers = new Array(this.childCount).fill(null);
  }

  loadSavedPassengers(UID: string): void {
    this.passengerService.getPassengersByUID().subscribe(
      (data) => {
        this.savedPassengers = data;
      },
      (error) => {
        console.error('Lỗi khi tải danh sách hành khách:', error);
      }
    );
  }

  // Hàm xử lý chọn hành khách đã lưu cho người lớn hoặc trẻ em
  onSelectSavedPassenger(
    type: 'adult' | 'child',
    index: number,
    event: any
  ): void {
    const selectedId = event.target.value;
    if (!selectedId) return;
    if (type === 'adult') {
      this.selectedAdultPassengers[index] = selectedId;
    } else {
      this.selectedChildPassengers[index] = selectedId;
    }
    const selected = this.savedPassengers.find(
      (p) => p.ma_hanh_khach === selectedId
    );
    if (selected) {
      const formArrayName = type === 'adult' ? 'adults' : 'children';
      const formArray = this.passengerForm.get(formArrayName) as FormArray;
      formArray.at(index).patchValue({
        danh_xung: selected.danh_xung,
        ho: selected.ho_hanh_khach,
        ten: selected.ten_hanh_khach,
        birthDate: new Date(selected.ngay_sinh).toISOString().split('T')[0],
        quoc_tich: selected.quoc_tich,
        phone: selected.so_dien_thoai,
      });
    }
  }

  // Hàm trả về danh sách hành khách đã lưu, loại trừ những đã được chọn ở các form khác
  getAvailablePassengers(type: 'adult' | 'child', currentIndex: number): any[] {
    // Nếu savedPassengers không phải là mảng, trả về mảng rỗng
    if (!Array.isArray(this.savedPassengers)) {
      return [];
    }

    // Lấy danh sách ID đã được chọn ở cả form người lớn và trẻ em
    const allSelectedIds = [
      ...this.selectedAdultPassengers.filter((id) => id !== null && id !== ''),
      ...this.selectedChildPassengers.filter((id) => id !== null && id !== ''),
    ];

    // Lấy ID hiện tại (nếu đã được chọn) của form hiện tại
    const currentSelectedId =
      type === 'adult'
        ? this.selectedAdultPassengers[currentIndex]
        : this.selectedChildPassengers[currentIndex];

    // Lọc danh sách hành khách đã lưu: nếu hành khách hiện tại đã được chọn ở form khác, loại trừ.
    // Nếu hành khách trùng với giá trị đang chọn của form hiện tại thì vẫn hiển thị.
    return this.savedPassengers.filter((passenger) => {
      if (passenger.ma_hanh_khach === currentSelectedId) {
        return true;
      }
      return !allSelectedIds.includes(passenger.ma_hanh_khach);
    });
  }

  // Hàm lưu thông tin một hành khách (adult hoặc child)
  savePassenger(type: 'adult' | 'child', index: number): void {
    const formArrayName = type === 'adult' ? 'adults' : 'children';
    const formArray = this.passengerForm.get(formArrayName) as FormArray;
    const passengerData = formArray.at(index).value;
    const UID = localStorage.getItem('UID');
    if (!UID) {
      Swal.fire({
        title: 'Đăng nhập để lưu hành khách?',
        text: 'Bạn cần đăng nhập để lưu hành khách.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Đăng nhập',
        cancelButtonText: 'Hủy',
      }).then((result) => {
        if (result.isConfirmed) {
          this.router.navigate(['/login'], {
            queryParams: { returnUrl: this.router.url },
          });
        }
      });
      return;
    }
    // Chuyển đổi dữ liệu nếu cần (ví dụ: ghép họ và tên, chuyển đổi danh_xung thành giới tính)
    const payload = {
      danh_xung: passengerData.danh_xung,
      ho_hanh_khach: passengerData.ho, // hoặc ghép nếu cần
      ten_hanh_khach: passengerData.ten,
      ngay_sinh: passengerData.birthDate,
      so_dien_thoai: passengerData.phone || '',
      quoc_tich: passengerData.quoc_tich,
      UID,
    };
    Swal.fire({
      title: 'Xác nhận lưu thông tin hành khách?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
    }).then((result) => {
      if (result.isConfirmed) {
        this.passengerService.savePassenger(payload).subscribe(
          (res) => {
            Swal.fire('Thành công', res.message, 'success');
          },
          (err) => {
            Swal.fire(err.error.message, 'Vui lòng thử lại', 'error');
          }
        );
      }
    });
  }

  formatPhoneNumber() {
    let phoneControl = this.passengerForm.get('contact.phone');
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

  // Hàm định dạng số điện thoại cho một phần tử trong FormArray (cho cả người lớn và trẻ em)
  formatPhone(formArrayName: string, index: number): void {
    const formArray = this.passengerForm.get(formArrayName) as FormArray;
    const phoneControl = formArray.at(index).get('phone');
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

  // Validator cho người lớn: tuổi ≥ 12
  adultAgeValidator(control: any) {
    const birthDate = new Date(control.value);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    return age >= 12 ? null : { adultAge: true };
  }

  // Validator cho trẻ em: tuổi < 12
  childAgeValidator(control: any) {
    const birthDate = new Date(control.value);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();
    return 2 < age && age < 12 ? null : { childAge: true };
  }

  calculateTotalPrice(): void {
    const gia = Number(this.flight?.gia_ghe) || 0;
    const adultTotal = this.adultCount * gia;
    const childTotal = this.childCount * gia * 0.9;
    const infantTotal = this.infantCount * gia * 0.1;
    this.totalPrice = adultTotal + childTotal + infantTotal;
  }

  getVietnameseDate(dateInput: any): string {
    if (!dateInput) return '';
    const dateObj = new Date(dateInput);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    };
    // Chuyển đổi sang định dạng tiếng Việt
    return dateObj.toLocaleDateString('vi-VN', options);
  }

  // Hàm tính thời lượng bay dựa trên gio_cat_canh và gio_ha_canh
  getDuration(flight: any): string {
    if (!flight || !flight.gio_cat_canh || !flight.gio_ha_canh) {
      return '';
    }
    const departure = new Date(flight.gio_cat_canh);
    const arrival = new Date(flight.gio_ha_canh);
    const diffMs = arrival.getTime() - departure.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMinutes = Math.floor((diffMs % 3600000) / 60000);
    return `${diffHours}h${diffMinutes}m`;
  }

  // Getters cho form arrays
  get adults(): FormArray {
    return this.passengerForm.get('adults') as FormArray;
  }
  get children(): FormArray {
    return this.passengerForm.get('children') as FormArray;
  }

  onSubmit(): void {
    if (this.passengerForm.invalid) {
      this.passengerForm.markAllAsTouched();
      return;
    }
    // Xác nhận thông tin với SweetAlert2
    Swal.fire({
      title: 'Xác nhận thông tin?',
      text: 'Vui lòng kiểm tra lại thông tin các hành khách.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Xác nhận',
      cancelButtonText: 'Hủy',
    }).then((result) => {
      if (result.isConfirmed) {
        // Chuyển dữ liệu thành chuỗi JSON để truyền qua queryParams, bổ sung thêm số lượng hành khách
        const queryParams = {
          passengerData: JSON.stringify(this.passengerForm.value),
          flight: JSON.stringify(this.flight),
          seatClass: this.seatClass,
          totalPrice: this.totalPrice,
          adultCount: this.adultCount,
          childCount: this.childCount,
          infantCount: this.infantCount,
        };
        this.router.navigate(['/payment'], { queryParams });
      }
    });
  }
}

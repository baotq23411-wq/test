import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-search-bar',
  imports: [FormsModule, CommonModule, RouterModule],
  templateUrl: './search-bar.component.html',
  styleUrls: ['./search-bar.component.css'],
})
export class SearchBarComponent {
  // Các biến tìm kiếm và số hành khách, hạng ghế
  tripType: string = 'oneway';
  departureDate: string = '';
  returnDate: string = '';
  departureAirport: string = 'SGN';
  arrivalAirport: string = 'HAN';

  adultCount: number = 1;
  childCount: number = 0;
  infantCount: number = 0;
  passengerText: string = '1 người lớn, 0 trẻ em, 0 em bé';

  // Thêm biến cho hạng ghế
  seatClass: string = 'Phổ thông';

  isDropdownOpen: boolean = false;

  constructor(private router: Router) {}

  ngOnInit() {
    // Đặt ngày khởi hành mặc định là ngày hiện tại (định dạng yyyy-MM-dd)
    this.departureDate = new Date().toISOString().split('T')[0];

    if (this.tripType === 'oneway') {
      this.returnDate = new Date().toISOString().split('T')[0];
    }
  }

  selectOneWay() {
    this.tripType = 'oneway';
    this.returnDate = new Date().toISOString().split('T')[0];
  }

  selectRoundTrip() {
    this.tripType = 'roundtrip';
    this.returnDate = '';
  }

  updatePassengers(type: string, change: number) {
    if (type === 'adult') {
      this.adultCount = Math.max(1, this.adultCount + change);
    } else if (type === 'child') {
      this.childCount = Math.max(0, this.childCount + change);
    } else if (type === 'infant') {
      this.infantCount = Math.max(0, this.infantCount + change);
    }
    this.passengerText = `${this.adultCount} người lớn, ${this.childCount} trẻ em, ${this.infantCount} em bé`;
  }

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
  }

  // Hàm chuyển hướng tìm chuyến bay
  onSearch() {
    const queryParams = {
      departure: this.departureAirport,
      arrival: this.arrivalAirport,
      departureDate: this.departureDate,
      returnDate: this.tripType === 'roundtrip' ? this.returnDate : null,
      seatClass: this.seatClass,
      adult: this.adultCount,
      child: this.childCount,
      infant: this.infantCount,
      tripType: this.tripType,
    };
    this.router.navigate(['/flight-list'], { queryParams });
  }

  // Hàm kiểm tra route hiện tại
  isActive(route: string): boolean {
    return this.router.url === route;
  }

  updateDeparture(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.departureAirport = target?.value || this.departureAirport;
  }

  updateArrival(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.arrivalAirport = target?.value || this.arrivalAirport;
  }
}

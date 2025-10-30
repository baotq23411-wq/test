import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AddPassengerComponent } from '../add-passenger/add-passenger.component';
import { UserToolbarComponent } from '../user-toolbar/user-toolbar.component';
import { PassengerService, Customer } from '../services/passenger.service';
import { FooterComponent } from "../footer/footer.component";

@Component({
  selector: 'app-saved-passenger',
  imports: [CommonModule, AddPassengerComponent, UserToolbarComponent, FooterComponent],
  templateUrl: './saved-passenger.component.html',
  styleUrls: ['./saved-passenger.component.css'],
})
export class SavedPassengerComponent {
  customers: Customer[] = [];
  isVisibleEdit: boolean = false;
  isAddingCustomer: boolean = false;
  editingCustomer: Customer | null = null;

  constructor(private passengerService: PassengerService) {
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.passengerService.getPassengersByUID().subscribe(
      (data) => {
        this.customers = data;
      },
      (err) => console.error(err)
    );
  }

  toggleVisibilityEdit(isAdding: boolean, customer: Customer | null = null) {
    this.isVisibleEdit = !this.isVisibleEdit;
    this.isAddingCustomer = isAdding;
    this.editingCustomer = customer ? { ...customer } : null;
  }

  addCustomer(newCustomer: Customer) {
    const UID = localStorage.getItem('UID') || '';
    if (this.isAddingCustomer) {
      this.passengerService.addPassenger(newCustomer, UID).subscribe(
        (createdCustomer) => {
          this.loadCustomers();
          this.onCancelEdit();
        },
        (err) => console.error(err)
      );
    } else if (this.editingCustomer) {
      // Đảm bảo giữ lại ma_hanh_khach của hành khách đang chỉnh sửa
      newCustomer.ma_hanh_khach = this.editingCustomer.ma_hanh_khach;
      this.passengerService.updatePassenger(newCustomer).subscribe(
        (updatedCustomer) => {
          this.loadCustomers();
          this.onCancelEdit();
        },
        (err) => console.error(err)
      );
    }
  }

  removeCustomer(ma_hanh_khach: string): void {
    this.passengerService.deletePassenger(ma_hanh_khach).subscribe(
      () => {
        this.loadCustomers(); // Tải lại danh sách khách hàng
      },
      (err) => console.error(err)
    );
  }

  onCancelEdit() {
    this.isVisibleEdit = false;
  }
}

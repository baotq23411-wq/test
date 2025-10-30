import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Customer } from '../services/passenger.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-add-passenger',
  standalone: true,
  imports: [FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './add-passenger.component.html',
  styleUrls: ['./add-passenger.component.css'],
})
export class AddPassengerComponent implements OnInit {
  @Input() editingCustomer: Customer | null = null;
  @Output() addPassenger = new EventEmitter<Customer>();
  @Output() cancelEdit = new EventEmitter<void>();

  passengerForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.passengerForm = this.fb.group({
      danh_xung: ['', Validators.required],
      ho_hanh_khach: ['', Validators.required],
      ten_hanh_khach: ['', Validators.required],
      ngay_sinh: ['', Validators.required],
      so_dien_thoai: ['', [Validators.pattern('^(\\+\\d{1,2})?\\d{10,16}$')]],
      quoc_tich: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    if (this.editingCustomer) {
      const formattedDate = new Date(this.editingCustomer.ngay_sinh)
        .toISOString()
        .substring(0, 10);
      this.passengerForm.patchValue({
        danh_xung: this.editingCustomer.danh_xung || '',
        ho_hanh_khach: this.editingCustomer.ho_hanh_khach,
        ten_hanh_khach: this.editingCustomer.ten_hanh_khach,
        ngay_sinh: formattedDate,
        so_dien_thoai: this.editingCustomer.so_dien_thoai,
        quoc_tich: this.editingCustomer.quoc_tich,
      });
    }
  }

  formatPhoneNumber() {
    let phoneControl = this.passengerForm.get('so_dien_thoai');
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

  onSubmit(): void {
    if (this.passengerForm.valid) {
      this.addPassenger.emit(this.passengerForm.value);
      this.passengerForm.reset();
    } else {
      this.passengerForm.markAllAsTouched();
    }
  }

  onCancel(): void {
    this.cancelEdit.emit();
  }
}

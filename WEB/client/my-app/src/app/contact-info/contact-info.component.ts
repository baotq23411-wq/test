import { Component } from '@angular/core';
import { BannerBottomComponent } from "../banner-bottom/banner-bottom.component";
import { FooterComponent } from "../footer/footer.component";

@Component({
  selector: 'app-contact-info',
  imports: [BannerBottomComponent, FooterComponent],
  templateUrl: './contact-info.component.html',
  styleUrl: './contact-info.component.css'
})
export class ContactInfoComponent {
  isDropdownOpen = false;
  isFormOpen = false;

  toggleDropdown() {
    this.isDropdownOpen = !this.isDropdownOpen;
    if (this.isDropdownOpen) {
      this.isFormOpen = false;
    }
  }

  toggleForm() {
    this.isFormOpen = !this.isFormOpen;
    if (this.isFormOpen) {
      this.isDropdownOpen = false;
    }
  }
}

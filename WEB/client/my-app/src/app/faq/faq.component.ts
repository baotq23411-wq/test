import { Component } from '@angular/core';
import { BannerBottomComponent } from "../banner-bottom/banner-bottom.component";
import { FooterComponent } from "../footer/footer.component";

@Component({
  selector: 'app-faq',
  imports: [BannerBottomComponent, FooterComponent],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css'
})
export class FaqComponent {
  // Mảng để lưu trạng thái active của từng mục FAQ
  activeIndices: boolean[] = new Array(6).fill(false);

  // Hàm toggle để xử lý việc hiện/ẩn dropdown
  toggleDropdown(index: number, event: Event) {
    event.preventDefault(); // Ngăn chặn hành vi mặc định của thẻ <a>
    
    // Đóng tất cả các dropdown khác
    this.activeIndices = this.activeIndices.map((_, i) => i === index ? !this.activeIndices[i] : false);
  }
}

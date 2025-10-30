import { Component, AfterViewInit } from '@angular/core';
import { BannerBottomComponent } from "../banner-bottom/banner-bottom.component";
import { FooterComponent } from "../footer/footer.component";

@Component({
  selector: 'app-faq-ap',
  templateUrl: './faq-ap.component.html',
  styleUrls: ['./faq-ap.component.css'] // Sửa styleUrl thành styleUrls
  ,
  imports: [BannerBottomComponent, FooterComponent]
})
export class FaqApComponent implements AfterViewInit {

  ngAfterViewInit() {
    const tabs = document.querySelectorAll<HTMLElement>('.faq-tab');
    const items = document.querySelectorAll<HTMLElement>('.faq-item');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        // Xóa class "active" khỏi tất cả tabs và items
        tabs.forEach(t => t.classList.remove('active'));
        items.forEach(item => item.classList.remove('active'));

        // Thêm class "active" vào tab được click
        tab.classList.add('active');

        // Lấy ID mục tiêu từ data-target
        const targetId = tab.getAttribute('data-target');
        if (targetId) {
          const target = document.getElementById(targetId);
          if (target) {
            target.classList.add('active');
          }
        }
      });
    });
  }
}

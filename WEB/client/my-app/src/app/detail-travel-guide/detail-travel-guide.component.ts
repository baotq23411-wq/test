import { Component } from '@angular/core';
import { BannerBottomComponent } from "../banner-bottom/banner-bottom.component";
import { FooterComponent } from "../footer/footer.component";

@Component({
  selector: 'app-detail-travel-guide',
  imports: [BannerBottomComponent, FooterComponent],
  templateUrl: './detail-travel-guide.component.html',
  styleUrl: './detail-travel-guide.component.css'
})
export class DetailTravelGuideComponent {

}

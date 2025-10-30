import { Component } from '@angular/core';
import { FooterComponent } from '../footer/footer.component';
import { BannerBottomComponent } from "../banner-bottom/banner-bottom.component";

@Component({
  selector: 'app-promotions',
  imports: [FooterComponent, BannerBottomComponent],
  templateUrl: './promotions.component.html',
  styleUrl: './promotions.component.css',
})
export class PromotionsComponent {}

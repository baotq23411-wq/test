import { Component } from '@angular/core';
import { SearchBarComponent } from "../search-bar/search-bar.component";
import { PromoBannerComponent } from "../promo-banner/promo-banner.component";
import { BlogListComponent } from "../blog-list/blog-list.component";
import { ReasonsComponent } from "../reasons/reasons.component";
import { BannerBottomComponent } from "../banner-bottom/banner-bottom.component";
import { FooterComponent } from "../footer/footer.component";
import { PriorityComponent } from "../priority/priority.component";

@Component({
  selector: 'app-home-page',
  imports: [SearchBarComponent, PromoBannerComponent, BlogListComponent, ReasonsComponent, BannerBottomComponent, FooterComponent, PriorityComponent],
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.css',
})
export class HomePageComponent {

}

import { Component } from '@angular/core';
import { BlogListComponent } from '../blog-list/blog-list.component';
import { ReasonsComponent } from '../reasons/reasons.component';
import { BannerBottomComponent } from '../banner-bottom/banner-bottom.component';
import { FooterComponent } from '../footer/footer.component';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-travel-guide',
  imports: [
    BlogListComponent,
    ReasonsComponent,
    BannerBottomComponent,
    FooterComponent,
    RouterModule,
    CommonModule,
  ],
  templateUrl: './travel-guide.component.html',
  styleUrl: './travel-guide.component.css',
})
export class TravelGuideComponent {
  // ////
  constructor(private router: Router) {}

  isActive(route: string): boolean {
    return this.router.url === route;
  }
}

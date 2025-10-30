import { Routes } from '@angular/router';
import { AuthGuard, AuthGuardLogged } from './guards/auth.guard';

import { HomePageComponent } from './home-page/home-page.component';
import { RegisterPageComponent } from './register-page/register-page.component';
import { LoginPageComponent } from './login-page/login-page.component';
import { TravelGuideComponent } from './travel-guide/travel-guide.component';
import { DetailTravelGuideComponent } from './detail-travel-guide/detail-travel-guide.component';
import { PromotionsComponent } from './promotions/promotions.component';
import { PolicyComponent } from './policy/policy.component';
import { TermConditionComponent } from './term-condition/term-condition.component';
import { FaqComponent } from './faq/faq.component';
import { ContactInfoComponent } from './contact-info/contact-info.component';
import { FlightListComponent } from './flight-list/flight-list.component';
import { PassengerFormComponent } from './passenger-form/passenger-form.component';
import { PaymentComponent } from './payment/payment.component';
import { PaymentVietQRComponent } from './payment-vietqr/payment-vietqr.component';
import { PaymentBankingComponent } from './payment-banking/payment-banking.component';
import { PaymentEwalletComponent } from './payment-ewallet/payment-ewallet.component';
import { FaqApComponent } from './faq-ap/faq-ap.component';
import { AccPointComponent } from './acc-point/acc-point.component';
import { BookingHistoryComponent } from './booking-history/booking-history.component';
import { SavedPassengerComponent } from './saved-passenger/saved-passenger.component';
import { ChangeAccInfoComponent } from './change-acc-info/change-acc-info.component';

export const routes: Routes = [
  { path: '', component: HomePageComponent, pathMatch: 'full' }, // Trang chủ
  {
    path: 'register',
    component: RegisterPageComponent,
    canActivate: [AuthGuard],
  },
  { path: 'login', component: LoginPageComponent, canActivate: [AuthGuard] },
  { path: 'travel-guide', component: TravelGuideComponent },
  { path: 'detail-travel-guide', component: DetailTravelGuideComponent },
  { path: 'promotions', component: PromotionsComponent },
  { path: 'policy', component: PolicyComponent },
  { path: 'term-condition', component: TermConditionComponent },
  { path: 'faq', component: FaqComponent },
  { path: 'contact-info', component: ContactInfoComponent },
  { path: 'flight-list', component: FlightListComponent },
  { path: 'passenger-form', component: PassengerFormComponent },
  { path: 'payment', component: PaymentComponent },
  { path: 'payment-vietqr', component: PaymentVietQRComponent },
  { path: 'payment-ewallet', component: PaymentEwalletComponent },
  { path: 'payment-banking', component: PaymentBankingComponent },
  { path: 'faq-ap', component: FaqApComponent },
  {
    path: 'account-point',
    component: AccPointComponent,
    canActivate: [AuthGuardLogged],
  },
  {
    path: 'account-booking-history',
    component: BookingHistoryComponent,
    canActivate: [AuthGuardLogged],
  },
  {
    path: 'account-passenger-list',
    component: SavedPassengerComponent,
    canActivate: [AuthGuardLogged],
  },
  {
    path: 'account-edit',
    component: ChangeAccInfoComponent,
    canActivate: [AuthGuardLogged],
  },
  { path: '**', redirectTo: '', pathMatch: 'full' }, // Chuyển hướng trang không hợp lệ về HomePageComponent
];

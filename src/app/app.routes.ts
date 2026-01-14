import {  Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login/login.component'; 
import { SignupComponent } from './features/auth/signup/signup.component';
import { LogoutComponent } from './features/auth/logout/logout.component';
import { DashboardsidebarComponent } from './features/DashboardComponents/dashboardsidebar/dashboardsidebar.component';
import { TrendingtodayComponent } from './features/DashboardComponents/trendingtoday/trendingtoday.component';
import { VideooptimizeComponent } from './features/DashboardComponents/videooptimize/videooptimize.component';
import { GenerateTitleDiscriptionScriptComponent } from './features/DashboardComponents/generate-title-discription-script/generate-title-discription-script.component';
import { ThumbnailMakerComponent } from './features/DashboardComponents/thumbnail-maker/thumbnail-maker.component';
import { TrendingKeywordGeneratorComponent } from './features/DashboardComponents/trending-keyword-generator/trending-keyword-generator.component';
import { OutliersComponent } from './features/DashboardComponents/outliers/outliers.component';
import { TrendingIdeasComponent } from './features/DashboardComponents/trending-ideas/trending-ideas.component';
import { AichatComponent } from './features/DashboardComponents/aichat/aichat.component';
import { PricingComponent } from './features/pricing/pricing.component';
import { CheckoutPageComponent } from './features/pricing/checkout-page/checkout-page.component';
import { ViewAllPlansComponent } from './features/pricing/view-all-plans/view-all-plans.component';
import { AuthGuard } from './core/guards/auth.guard';
import { DashboardheaderComponent } from './features/DashboardComponents/dashboardheader/dashboardheader.component';
import { GenerateContentComponent } from './features/DashboardComponents/generate-content/generate-content.component';
import { KeywordDashboardComponent } from './features/DashboardComponents/keyword-dashboard/keyword-dashboard.component';
import { ProfileComponent } from './features/DashboardComponents/profile/profile.component';
import { SettingsComponent } from './features/DashboardComponents/settings/settings.component';
import { AccountComponent } from './features/DashboardComponents/account/account.component';
import { RelatedkeywordsComponent } from './features/DashboardComponents/relatedkeywords/relatedkeywords.component';
import { QuestionsComponent } from './features/DashboardComponents/questions/questions.component';
import { MatchingtermsComponent } from './features/DashboardComponents/matchingterms/matchingterms.component';
import { MobileFooterComponent } from './layouts/mobile-footer/mobile-footer.component';




export const routes: Routes = [
   // Default route
  { path: '', redirectTo: 'trending-today', pathMatch: 'full' },

   //others route
  { path: 'login', component: LoginComponent },
  { path: 'signup', component: SignupComponent },
  { path: 'logout', component: LogoutComponent },
  { path: 'dashboard-sidebar', component: DashboardsidebarComponent },
  { path: 'trending-today', component: TrendingtodayComponent, canActivate: [AuthGuard] },
  { path: 'video-optimize', component: VideooptimizeComponent },
  { path: 'generate-title-discription-script', component: GenerateTitleDiscriptionScriptComponent },
  { path: 'thumbnail-maker', component: ThumbnailMakerComponent },
  { path: 'trending-keyword-generator', component: TrendingKeywordGeneratorComponent },
  { path: 'outliers', component: OutliersComponent },
  { path: 'trending-ideas', component: TrendingIdeasComponent },
  { path: 'aichat', component: AichatComponent },
  { path: 'pricing', component: PricingComponent },
  { path: 'checkout/:planId', component: CheckoutPageComponent, canActivate: [AuthGuard] },
  { path: 'view-all-plans', component: ViewAllPlansComponent },
  { path: 'profile', component: ProfileComponent, canActivate: [AuthGuard] },
  { path: 'settings', component: SettingsComponent, canActivate: [AuthGuard] },
  { path: 'account', component: AccountComponent, canActivate: [AuthGuard] },
  { path: 'dashboardheader', component: DashboardheaderComponent },
  { path: 'generateContent', component: GenerateContentComponent },
  { path: 'keywordDashboard', component: KeywordDashboardComponent },
  { path: 'questions', component: QuestionsComponent},
  { path: 'matchingterms', component: MatchingtermsComponent},
  { path: 'relatedkeywords', component: RelatedkeywordsComponent},  
  { path: 'mobile-footer', component: MobileFooterComponent },
  
];
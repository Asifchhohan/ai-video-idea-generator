import { Component, OnDestroy, OnInit, Inject, PLATFORM_ID } from '@angular/core';
import { Subscription } from 'rxjs';
import { DeviceService } from '../../../shared/services/device.service';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MobileMenuService } from './sidebar.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dashboardsidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboardsidebar.component.html',
  styleUrls: ['./dashboardsidebar.component.scss']
})
export class DashboardsidebarComponent implements OnDestroy, OnInit {

  public isMobile: boolean = false;
  public mobileMenuOpen: boolean = false;
  public selected: string | null = null;
  public isLoggedIn: boolean = false;
  public showSidebar: boolean = false;
  private deviceSub?: Subscription;
  private sidebarSub?: Subscription;

  constructor(private deviceService: DeviceService, private mobileMenuService: MobileMenuService, private router: Router, private authService: AuthService, @Inject(PLATFORM_ID) private platformId: Object) {
    this.isMobile = this.deviceService.isMobile;
    this.isLoggedIn = this.authService.isLoggedIn();
    this.showSidebar = this.isLoggedIn && !this.router.url.includes('/login') && !this.router.url.includes('/signup');
    // start closed on mobile; header hamburger will open it
    this.mobileMenuOpen = false;
    this.deviceSub = this.deviceService.isMobile$.subscribe(val => {
      this.isMobile = val;
      // when switching back to desktop ensure mobile panel is closed
      if (!val) {
        this.mobileMenuOpen = false;
      }
    });

    // subscribe to service for header-driven toggles
    this.sidebarSub = this.mobileMenuService.mobileMenuState$.subscribe(v => {
      if (typeof window !== 'undefined') console.debug('[Dashboardsidebar] mobileMenuState$ ->', v);
      this.mobileMenuOpen = v;
    });

    // reflect current route as selected item
    this.updateSelectedFromUrl(this.router.url);
    this.router.events.subscribe(e => {
      if (e instanceof NavigationEnd) this.updateSelectedFromUrl(e.urlAfterRedirects);
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      // Re-check login status on browser after hydration
      this.isLoggedIn = this.authService.isLoggedIn();
      this.showSidebar = this.isLoggedIn && !this.router.url.includes('/login') && !this.router.url.includes('/signup');
    }
  }

  ngOnDestroy(): void {
    this.deviceSub?.unsubscribe();
    this.sidebarSub?.unsubscribe();
  }

  toggleMobileMenu() {
    // route toggle through service so header and other controls stay in sync
    this.mobileMenuService.toggle();
  }

  select(key: string) {
    this.selected = key;
  }

  private updateSelectedFromUrl(url: string) {
    this.showSidebar = this.isLoggedIn && !url.includes('/login') && !url.includes('/signup');
    if (!url) { this.selected = null; return; }
    if (url.includes('trending-today')) this.selected = 'trending-today';
    else if (url.includes('video-optimize')) this.selected = 'video-optimize';
    else if (url.includes('generate-title-discription-script')) this.selected = 'generate-title-discription-script';
    else if (url.includes('thumbnail-maker')) this.selected = 'thumbnail-maker';
    else if (url.includes('trending-keyword-generator')) this.selected = 'trending-keyword-generator';
    else if (url.includes('outliers')) this.selected = 'outliers';
    else if (url.includes('trending-ideas')) this.selected = 'trending-ideas';
    else if (url.includes('aichat')) this.selected = 'aichat';
    else if (url.includes('pricing')) this.selected = 'pricing';
    else this.selected = null;
  }

}
